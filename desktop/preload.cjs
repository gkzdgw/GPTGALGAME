const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('nativeStudio', {
  save: (name, text) => ipcRenderer.invoke('save',name,text),
  pack: data => ipcRenderer.invoke('pack',data)
})
