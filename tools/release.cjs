const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { portable, gameFiles } = require('../desktop/pack.cjs')
const project = require('../demo/sample.cjs')()
const app = path.resolve('dist/app')
const exe = process.env.QINGFAN_RUNTIME ? path.resolve(process.env.QINGFAN_RUNTIME,'electron.exe') : require('electron')
if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Use Windows x64 for portable releases')
const files = {}
function add(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const file = path.join(dir,entry.name)
    if (entry.isDirectory()) add(file)
    else if (entry.isFile()) files[path.relative(app,file).replaceAll('\\','/')] = file
  }
}
async function main() {
  for (const name of ['index.html','core.cjs','package.json','main.cjs','pack.cjs','preload.cjs','player.html','game.cjs']) files[name] = path.join(app,name)
  for (const name of ['yazl','buffer-crc32']) add(path.join(app,'node_modules',name))
  await portable({ exe, files, filename:'dist/Qingfan-Windows-x64.zip', player:false })
  await portable({ exe, files:gameFiles(app,project), filename:'dist/SummerTicket-Windows-x64.zip', player:true })
  const listing = []
  for (const name of ['Qingfan.html','Qingfan-Windows-x64.zip','SummerTicket.html','SummerTicket-Windows-x64.zip','SummerTicket.qfan']) {
    const hash = crypto.createHash('sha256')
    for await (const part of fs.createReadStream('dist/' + name)) hash.update(part)
    listing.push(hash.digest('hex') + '  ' + name)
  }
  fs.writeFileSync('dist/SHA256SUMS.txt', listing.join('\n') + '\n')
  console.log(listing.join('\n'))
}
main().catch(err => { console.error(err); process.exitCode = 1 })
