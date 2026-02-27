const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('walletAPI', {
  getBalance: () => ipcRenderer.invoke('get-balance'),
  getTransactions: () => ipcRenderer.invoke('get-transactions'),
  addTransaction: (transaction) => ipcRenderer.invoke('add-transaction', transaction),
  updateBalance: (balance) => ipcRenderer.invoke('update-balance', balance),
  clearHistory: () => ipcRenderer.invoke('clear-history'),
  resetAll: () => ipcRenderer.invoke('reset-all')
});
