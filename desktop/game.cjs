const { app, BrowserWindow, Menu, session } = require('electron')
const path = require('node:path')
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_, __, respond) => respond(false))
  const window = new BrowserWindow({
    width: 1280, height: 720, useContentSize: true, minWidth: 720, minHeight: 450,
    show: !app.commandLine.hasSwitch('headless'), backgroundColor: '#070c16',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: false }
  })
  window.webContents.setWindowOpenHandler(() => ({ action:'deny' }))
  window.webContents.on('will-navigate', e => e.preventDefault())
  window.loadFile(path.join(__dirname, 'index.html'))
})
app.on('window-all-closed', () => app.quit())
