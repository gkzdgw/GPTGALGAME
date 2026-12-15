const { app, BrowserWindow, Menu, session, dialog, ipcMain } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { atomic, portable, gameFiles } = require('./pack.cjs')
const { publish } = require('./core.cjs')
const clean = s => path.basename(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim()
let window, busy = false
async function choose(event, name, extension, title, write) {
  if (event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame || busy) return
  busy = true
  try {
    const { canceled, filePath } = await dialog.showSaveDialog(window, {
      title, defaultPath: clean(name), filters: [{ name:title, extensions:[extension] }]
    })
    if (canceled || !filePath) return
    if (path.extname(filePath).toLowerCase() !== '.' + extension) throw Error('请选择 .' + extension + ' 文件。')
    return await write(filePath)
  } finally { busy = false }
}
ipcMain.handle('save', (event, name, data) => {
  const project = name.endsWith('.qfan')
  return choose(event, name, project ? 'qfan' : 'html', project ? '保存工程' : '导出离线游戏', file =>
    atomic(file, tmp => fs.promises.writeFile(tmp, data, {flag:'wx'})))
})
ipcMain.handle('pack', (event, text) => {
  if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('请在 Windows x64 编辑器中生成免安装包。')
  const project = publish(JSON.parse(text))
  const name = project.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,72) + '-Windows.zip'
  return choose(event, name, 'zip', '导出 Windows 免安装包', filename =>
    portable({ exe: process.execPath, filename, files: gameFiles(__dirname, project), player:true }))
})
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_, __, respond) => respond(false))
  window = new BrowserWindow({
    width: 1480, height: 945, minWidth: 1020, minHeight: 705, useContentSize:true,
    show: !app.commandLine.hasSwitch('headless'), backgroundColor:'#10141e',
    webPreferences: { preload: path.join(__dirname,'preload.cjs'), sandbox:true, nodeIntegration:false, contextIsolation:true, webviewTag:false }
  })
  window.webContents.on('will-navigate', e => e.preventDefault())
  window.webContents.setWindowOpenHandler(() => ({ action:'deny' }))
  window.loadFile(path.join(__dirname,'index.html'))
})
app.on('window-all-closed', () => app.quit())
