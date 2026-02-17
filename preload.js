const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectVideo: () => ipcRenderer.invoke('dialog:openFile'),
  processVideo: (path) => ipcRenderer.invoke('video:process', path),
  showItemInFolder: (path) => ipcRenderer.send('shell:showItemInFolder', path)
});
