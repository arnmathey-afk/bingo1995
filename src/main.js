// Processus principal : deux fenêtres (pupitre + écran public), un seul état.
const { app, BrowserWindow, ipcMain, screen, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const S = require('./state');
const pkg = require('../package.json');

// Nombre de boules : 90 par défaut, 75 pour la version « 75 » (variable
// BINGO_MAX en développement, champ bingoMax injecté au moment du build).
const MAX = S.configure(Number(process.env.BINGO_MAX) || pkg.bingoMax || 90);

let state = S.create();
let control = null;
let display = null;

// Une sauvegarde par version, pour que la 75 n'écrase jamais la 90.
const saveFile = () => path.join(app.getPath('userData'), MAX === 90 ? 'partie.json' : 'partie-' + MAX + '.json');

function load() {
  try {
    state = S.normalize(JSON.parse(fs.readFileSync(saveFile(), 'utf8')));
  } catch {
    state = S.create();
  }
}

function save() {
  try {
    const tmp = saveFile() + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state));
    fs.renameSync(tmp, saveFile());
  } catch (err) {
    console.error('Sauvegarde impossible :', err);
  }
}

function payload(event) {
  return {
    state,
    max: MAX,
    event: event || null,
    screens: screen.getAllDisplays().length,
    displayOpen: !!display && !display.isDestroyed()
  };
}

function broadcast(event) {
  const p = payload(event);
  for (const w of [control, display]) {
    if (w && !w.isDestroyed()) w.webContents.send('bingo:state', p);
  }
}

// Écran public : l'écran choisi, sinon le premier qui n'est pas l'écran principal.
function targetDisplay() {
  const all = screen.getAllDisplays();
  const chosen = all.find((d) => d.id === state.displayId);
  if (chosen) return chosen;
  const primary = screen.getPrimaryDisplay();
  return all.find((d) => d.id !== primary.id) || primary;
}

function placeDisplay() {
  if (!display || display.isDestroyed()) return;
  const d = targetDisplay();
  if (state.side === 'full') {
    display.setBounds(d.bounds);
    return;
  }
  const wa = d.workArea;
  const width = Math.floor(wa.width / 2);
  const x = state.side === 'left' ? wa.x : wa.x + wa.width - width;
  display.setBounds({ x, y: wa.y, width, height: wa.height });
}

function createDisplay() {
  display = new BrowserWindow({
    title: 'Le bingo de Jean Mich Mich' + (MAX === 90 ? '' : ' (' + MAX + ' numéros)'),
    frame: false,
    backgroundColor: '#b3122a',
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  display.setMenuBarVisibility(false);
  display.loadFile(path.join(__dirname, 'renderer', 'display.html'));
  display.once('ready-to-show', () => {
    placeDisplay();
    display.showInactive();
    if (control && !control.isDestroyed()) control.focus();
    broadcast(null);
  });
  display.on('closed', () => {
    display = null;
    broadcast(null);
  });
}

function createControl() {
  const wa = screen.getPrimaryDisplay().workArea;
  control = new BrowserWindow({
    title: 'Le bingo de Jean Mich Mich – pupitre' + (MAX === 90 ? '' : ' (' + MAX + ' numéros)'),
    width: Math.min(1280, wa.width),
    height: Math.min(800, wa.height),
    x: wa.x,
    y: wa.y,
    backgroundColor: '#1f6e3c',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  control.setMenuBarVisibility(false);
  control.loadFile(path.join(__dirname, 'renderer', 'control.html'));
  control.on('closed', () => {
    control = null;
    app.quit();
  });
}

function act(fn) {
  const r = fn(state);
  state = r.state;
  save();
  broadcast(r.event);
  return payload(r.event);
}

ipcMain.handle('bingo:get', () => payload(null));
ipcMain.handle('bingo:toggle', (_e, n) => act((s) => S.toggle(s, Number(n))));
ipcMain.handle('bingo:undo', () => act(S.undo));
ipcMain.handle('bingo:new-game', () => act(S.newGame));
ipcMain.handle('bingo:set-sound', (_e, on) => act((s) => ({ state: S.setSound(s, on), event: null })));
ipcMain.handle('bingo:set-side', (_e, side) => {
  const r = act((s) => ({ state: S.setSide(s, side), event: null }));
  placeDisplay();
  return r;
});
ipcMain.handle('bingo:next-screen', () => {
  const all = screen.getAllDisplays();
  const i = all.findIndex((d) => d.id === targetDisplay().id);
  const r = act((s) => ({ state: { ...s, displayId: all[(i + 1) % all.length].id }, event: null }));
  placeDisplay();
  return r;
});
ipcMain.handle('bingo:open-display', () => {
  if (!display) createDisplay();
  else display.focus();
  return true;
});

app.whenReady().then(() => {
  // Sur Mac on garde le menu de l'app (Cmd+Q, Cmd+H…) ; ailleurs, pas de menu.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null);
  load();
  createControl();
  createDisplay();
  const replace = () => { placeDisplay(); broadcast(null); };
  screen.on('display-added', replace);
  screen.on('display-removed', replace);
  screen.on('display-metrics-changed', replace);
});

app.on('window-all-closed', () => app.quit());
