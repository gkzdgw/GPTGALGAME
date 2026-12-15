const fs = require('node:fs')
const path = require('node:path')
const lucide = require('lucide')
const demo = require('../demo/sample.cjs')()
const read = file => fs.readFileSync(file, 'utf8')
const save = (file, text) => fs.writeFileSync('dist/' + file, text)
const source = names => names.split(' ').map(n => read('src/' + n + '.js')).join('\n;\n')
const safe = code => code.replaceAll('</script', '<\\/script')
const json = obj => JSON.stringify(obj).replaceAll('<', '\\u003c')
const layout = read('src/studio.html')
const view = source('stage player')
const edit = source('files editor panels actions events')
function icons(text) {
  const map = {}
  for (const key of Object.keys(lucide)) {
    if (!Array.isArray(lucide[key]) || !text.includes("'" + key + "'") && !text.includes('"' + key + '"')) continue
    map[key] = lucide[key].map(([tag, attrs]) =>
      '<' + tag + ' ' + Object.entries(attrs).filter(([k]) => k !== 'key').map(([k,v]) => k + '="' + v + '"').join(' ') + '/>').join('')
  }
  return '/* ' + read('node_modules/lucide/LICENSE') + ' */\nconst ICONS = ' + JSON.stringify(map) + ';\n'
}
// Keep the code license with the player when it leaves the editor as a single file.
const notice = '/* Qingfan GalGame Studio — code only. Game content and third-party components have separate terms.\n' +
  read('LICENSE').trimEnd() + '\n*/\n'
const shared = safe(notice + icons(view + edit + layout) + source('core') + ';\n' + view)
const head = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'">
<style id="sharedStyle">${read('src/game.css')}</style>`
const editor = `${head}<title>晴帆 GalGame 编辑器</title><style>${read('src/studio.css')}</style></head><body>
${layout}
<script type="application/json" id="demo">${json(demo)}</script>
<script id="sharedCode">${shared}</script>
<script>(()=>{ 'use strict';\n${safe(edit)}\n})()</script></body></html>`
const player = `${head}<title>晴帆</title></head><body>
<script id="story" type="application/json">__QINGFAN_DATA__</script>
<script>${shared}
const game = Story.validate(JSON.parse(document.getElementById('story').textContent), true)
document.title = game.name
launchGame(game)</script></body></html>`
fs.mkdirSync('dist/app', { recursive:true })
save('Qingfan.html',editor)
save('SummerTicket.html',player.replace('__QINGFAN_DATA__', () => json(demo)))
save('SummerTicket.qfan',JSON.stringify(demo))
save('app/index.html',editor)
save('app/player.html',player)
save('app/package.json',JSON.stringify({ name:'qingfan-studio', productName:'晴帆 GalGame 编辑器', version:require('../package.json').version, main:'main.cjs' }))
for (const file of ['main.cjs','preload.cjs','pack.cjs','game.cjs']) {
  if (fs.existsSync('desktop/' + file)) save('app/' + file, notice + read('desktop/' + file))
}
save('app/core.cjs',notice + read('src/core.js'))
for (const dep of ['yazl','buffer-crc32']) {
  fs.cpSync(path.resolve('node_modules',dep), path.resolve('dist/app/node_modules',dep), {recursive:true})
}
console.log('Built dist/Qingfan.html and dist/SummerTicket.html')
