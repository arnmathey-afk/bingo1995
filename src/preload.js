const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bingo', {
  get: () => ipcRenderer.invoke('bingo:get'),
  toggle: (n) => ipcRenderer.invoke('bingo:toggle', n),
  undo: () => ipcRenderer.invoke('bingo:undo'),
  newGame: () => ipcRenderer.invoke('bingo:new-game'),
  setSide: (side) => ipcRenderer.invoke('bingo:set-side', side),
  setSound: (on) => ipcRenderer.invoke('bingo:set-sound', on),
  nextScreen: () => ipcRenderer.invoke('bingo:next-screen'),
  openDisplay: () => ipcRenderer.invoke('bingo:open-display'),
  onState: (cb) => ipcRenderer.on('bingo:state', (_e, p) => cb(p))
});
