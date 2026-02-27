const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store({
  defaults: {
    balance: {
      copper: 0,
      silver: 0,
      electrum: 0,
      gold: 0,
      platinum: 0
    },
    transactions: []
  }
});

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Dungeon Wallet',
    backgroundColor: '#1a1410'
  });

  mainWindow.loadFile('index.html');

  // Remove menu bar for cleaner look
  mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('get-balance', () => {
  return store.get('balance');
});

ipcMain.handle('get-transactions', () => {
  return store.get('transactions');
});

ipcMain.handle('add-transaction', (event, transaction) => {
  const transactions = store.get('transactions');
  transactions.unshift({
    ...transaction,
    id: Date.now(),
    timestamp: new Date().toISOString()
  });

  // Keep only last 100 transactions
  if (transactions.length > 100) {
    transactions.pop();
  }

  store.set('transactions', transactions);
  return transactions;
});

ipcMain.handle('update-balance', (event, newBalance) => {
  store.set('balance', newBalance);
  return newBalance;
});

ipcMain.handle('clear-history', () => {
  store.set('transactions', []);
  return [];
});

ipcMain.handle('reset-all', () => {
  store.set('balance', {
    copper: 0,
    silver: 0,
    electrum: 0,
    gold: 0,
    platinum: 0
  });
  store.set('transactions', []);
  return { balance: store.get('balance'), transactions: [] };
});
