// Only runtime files from the official Windows x64 distribution are redistributable.
// Never recurse over the user's installation, profile, or project directory.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { pipeline } = require('node:stream/promises')
const { ZipFile } = require('yazl')
const runtimeFiles = [
  'chrome_100_percent.pak','chrome_200_percent.pak','d3dcompiler_47.dll',
  'dxcompiler.dll','dxil.dll','ffmpeg.dll','icudtl.dat','libEGL.dll','libGLESv2.dll',
  'LICENSE','LICENSES.chromium.html','resources.pak','snapshot_blob.bin',
  'v8_context_snapshot.bin','version','vk_swiftshader.dll','vk_swiftshader_icd.json',
  'vulkan-1.dll','locales/en-US.pak','locales/zh-CN.pak','locales/zh-TW.pak'
]
const optional = new Set(['libEGL.dll','libGLESv2.dll'])
async function atomic(filename, write) {
  const temp = filename + '.' + crypto.randomUUID() + '.part'
  try {
    await write(temp)
    await fs.promises.rename(temp, filename)
  } finally {
    await fs.promises.unlink(temp).catch(() => {})
  }
  return filename
}
function portable({ exe, filename, files, player }) {
  const base = path.dirname(exe)
  const zip = new ZipFile()
  const put = (src, name) => zip.addFile(src, name, { compressionLevel: 5 })
  put(exe, player ? 'Play.exe' : 'Qingfan.exe')
  for (const file of runtimeFiles) {
    const src = path.join(base,file)
    if (optional.has(file) && !fs.existsSync(src)) continue
    if (!fs.statSync(src).isFile()) throw Error('缺少运行文件 ' + file)
    put(src,file)
  }
  for (const [key, source] of Object.entries(files)) {
    const target = 'resources/app/' + key
    if (Buffer.isBuffer(source)) zip.addBuffer(source,target)
    else put(source,target)
  }
  const start = player ? 'Play.exe 开始游戏。进度保存在本机当前用户目录。' : 'Qingfan.exe 打开编辑器。按 F5 试玩，Ctrl + S 保存工程。'
  zip.addBuffer(Buffer.from('\uFEFF请先完整解压本文件夹，再双击 ' + start + '\r\n适用于 Windows 10/11 x64，无需安装或联网。请勿单独移动 exe。\r\n'), '请先阅读.txt')
  return atomic(filename, async tmp => {
    const done = pipeline(zip.outputStream,fs.createWriteStream(tmp,{flags:'wx'}))
    zip.on('error', error => zip.outputStream.destroy(error))
    zip.end()
    await done
  })
}
function gameFiles(app, project) {
  const data = JSON.stringify(project).replaceAll('<', '\\u003c')
  const code = fs.readFileSync(path.join(app,'player.html'),'utf8').replace('__QINGFAN_DATA__', () => data)
  // Distinct game profile. Do not use a user-provided filename or script path.
  const key = crypto.createHash('sha256').update(project.id).digest('hex').slice(0,20)
  return {
    'index.html': Buffer.from(code),
    'main.cjs': path.join(app,'game.cjs'),
    'package.json': Buffer.from(JSON.stringify({ name: 'qingfan-' + key, main: 'main.cjs', version:'1.0.0' }))
  }
}
module.exports = { atomic, portable, gameFiles }
