/**
 * Dungeon Wallet - Renderer Process
 * Handles all UI logic and currency calculations
 */

// D&D Currency conversion rates (in copper pieces)
const CURRENCY_VALUES = {
  copper: 1,
  silver: 10,
  electrum: 50,
  gold: 100,
  platinum: 1000
};

// Order for display and conversion
const CURRENCY_ORDER = ['platinum', 'gold', 'electrum', 'silver', 'copper'];

// State
let currentBalance = { copper: 0, silver: 0, electrum: 0, gold: 0, platinum: 0 };
let transactionType = 'add';

// DOM Elements
const elements = {
  platinumBalance: document.getElementById('platinumBalance'),
  goldBalance: document.getElementById('goldBalance'),
  electrumBalance: document.getElementById('electrumBalance'),
  silverBalance: document.getElementById('silverBalance'),
  copperBalance: document.getElementById('copperBalance'),
  totalValue: document.getElementById('totalValue'),
  addBtn: document.getElementById('addBtn'),
  subtractBtn: document.getElementById('subtractBtn'),
  transactionForm: document.getElementById('transactionForm'),
  submitBtn: document.getElementById('submitBtn'),
  inputPlatinum: document.getElementById('inputPlatinum'),
  inputGold: document.getElementById('inputGold'),
  inputElectrum: document.getElementById('inputElectrum'),
  inputSilver: document.getElementById('inputSilver'),
  inputCopper: document.getElementById('inputCopper'),
  transactionNote: document.getElementById('transactionNote'),
  historyList: document.getElementById('historyList'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),
  resetBtn: document.getElementById('resetBtn'),
  coinContainer: document.getElementById('coinContainer')
};

// Initialize the app
async function init() {
  await loadBalance();
  await loadTransactions();
  setupEventListeners();
}

// Load balance from storage
async function loadBalance() {
  currentBalance = await window.walletAPI.getBalance();
  updateBalanceDisplay();
}

// Load transaction history
async function loadTransactions() {
  const transactions = await window.walletAPI.getTransactions();
  renderTransactions(transactions);
}

// Setup event listeners
function setupEventListeners() {
  // Transaction type toggle
  elements.addBtn.addEventListener('click', () => setTransactionType('add'));
  elements.subtractBtn.addEventListener('click', () => setTransactionType('subtract'));

  // Form submission
  elements.transactionForm.addEventListener('submit', handleTransaction);

  // Clear history
  elements.clearHistoryBtn.addEventListener('click', clearHistory);

  // Reset all
  elements.resetBtn.addEventListener('click', resetAll);

  // Input validation - prevent negative numbers
  document.querySelectorAll('.coin-inputs input').forEach(input => {
    input.addEventListener('input', (e) => {
      if (e.target.value < 0) e.target.value = 0;
    });
  });
}

// Set transaction type (add/subtract)
function setTransactionType(type) {
  transactionType = type;

  elements.addBtn.classList.toggle('active', type === 'add');
  elements.subtractBtn.classList.toggle('active', type === 'subtract');

  elements.submitBtn.querySelector('.btn-text').textContent =
    type === 'add' ? 'Record Deposit' : 'Record Withdrawal';
  elements.submitBtn.classList.toggle('subtract', type === 'subtract');
}

// Convert total copper to highest denominations
function convertToHighestDenominations(totalCopper) {
  const result = { copper: 0, silver: 0, electrum: 0, gold: 0, platinum: 0 };

  if (totalCopper <= 0) return result;

  // Convert from highest to lowest
  result.platinum = Math.floor(totalCopper / CURRENCY_VALUES.platinum);
  totalCopper %= CURRENCY_VALUES.platinum;

  result.gold = Math.floor(totalCopper / CURRENCY_VALUES.gold);
  totalCopper %= CURRENCY_VALUES.gold;

  result.electrum = Math.floor(totalCopper / CURRENCY_VALUES.electrum);
  totalCopper %= CURRENCY_VALUES.electrum;

  result.silver = Math.floor(totalCopper / CURRENCY_VALUES.silver);
  totalCopper %= CURRENCY_VALUES.silver;

  result.copper = totalCopper;

  return result;
}

// Calculate total value in copper
function calculateTotalCopper(balance) {
  return Object.entries(balance).reduce((total, [currency, amount]) => {
    return total + (amount * CURRENCY_VALUES[currency]);
  }, 0);
}

// Format currency for display
function formatCurrency(balance) {
  const parts = [];

  if (balance.platinum > 0) parts.push(`${balance.platinum} PP`);
  if (balance.gold > 0) parts.push(`${balance.gold} GP`);
  if (balance.electrum > 0) parts.push(`${balance.electrum} EP`);
  if (balance.silver > 0) parts.push(`${balance.silver} SP`);
  if (balance.copper > 0) parts.push(`${balance.copper} CP`);

  return parts.length > 0 ? parts.join(', ') : '0 CP';
}

// Calculate total value in gold pieces (for display)
function calculateGoldValue(balance) {
  const totalCopper = calculateTotalCopper(balance);
  const goldValue = totalCopper / CURRENCY_VALUES.gold;
  return goldValue.toFixed(2);
}

// Update balance display
function updateBalanceDisplay(animate = false) {
  const displayElements = {
    platinum: elements.platinumBalance,
    gold: elements.goldBalance,
    electrum: elements.electrumBalance,
    silver: elements.silverBalance,
    copper: elements.copperBalance
  };

  Object.entries(displayElements).forEach(([currency, element]) => {
    const newValue = currentBalance[currency];
    const oldValue = parseInt(element.textContent);

    if (oldValue !== newValue) {
      element.textContent = newValue;

      if (animate) {
        element.closest('.coin-display').classList.add('updating');
        setTimeout(() => {
          element.closest('.coin-display').classList.remove('updating');
        }, 500);
      }
    }
  });

  elements.totalValue.textContent = `${calculateGoldValue(currentBalance)} GP`;
}

// Handle transaction submission
async function handleTransaction(e) {
  e.preventDefault();

  const transactionAmounts = {
    platinum: parseInt(elements.inputPlatinum.value) || 0,
    gold: parseInt(elements.inputGold.value) || 0,
    electrum: parseInt(elements.inputElectrum.value) || 0,
    silver: parseInt(elements.inputSilver.value) || 0,
    copper: parseInt(elements.inputCopper.value) || 0
  };

  // Check if any amount was entered
  const totalTransactionCopper = calculateTotalCopper(transactionAmounts);
  if (totalTransactionCopper === 0) {
    return; // No transaction to process
  }

  // Calculate new balance
  const currentTotalCopper = calculateTotalCopper(currentBalance);
  let newTotalCopper;

  if (transactionType === 'add') {
    newTotalCopper = currentTotalCopper + totalTransactionCopper;
  } else {
    newTotalCopper = currentTotalCopper - totalTransactionCopper;

    if (newTotalCopper < 0) {
      alert('Insufficient funds! You cannot withdraw more than you have.');
      return;
    }
  }

  // Convert to highest denominations
  const newBalance = convertToHighestDenominations(newTotalCopper);

  // Animate coins
  animateCoins(transactionAmounts, transactionType);

  // Save transaction
  const transaction = {
    type: transactionType,
    amounts: transactionAmounts,
    note: elements.transactionNote.value.trim(),
    balanceAfter: newBalance
  };

  await window.walletAPI.addTransaction(transaction);

  // Update balance
  currentBalance = newBalance;
  await window.walletAPI.updateBalance(newBalance);

  // Update UI
  setTimeout(() => {
    updateBalanceDisplay(true);
  }, 300);

  // Reload transactions
  await loadTransactions();

  // Reset form
  resetForm();
}

// Animate coins falling or rising
function animateCoins(amounts, type) {
  const coinTypes = ['platinum', 'gold', 'electrum', 'silver', 'copper'];
  const labels = { platinum: 'PP', gold: 'GP', electrum: 'EP', silver: 'SP', copper: 'CP' };

  let delay = 0;

  coinTypes.forEach(coinType => {
    const count = Math.min(amounts[coinType], 10); // Limit to 10 coins per type for performance

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        createAnimatedCoin(coinType, labels[coinType], type);
      }, delay);
      delay += 50;
    }
  });
}

// Create an animated coin element
function createAnimatedCoin(coinType, label, transactionType) {
  const coin = document.createElement('div');
  coin.className = `animated-coin ${coinType}`;
  if (transactionType === 'subtract') {
    coin.classList.add('withdraw');
  }
  coin.textContent = label;

  // Random horizontal position
  const randomX = Math.random() * (window.innerWidth - 60) + 30;
  coin.style.left = `${randomX}px`;

  if (transactionType === 'add') {
    coin.style.top = '-50px';
  } else {
    coin.style.bottom = '-50px';
  }

  elements.coinContainer.appendChild(coin);

  // Remove after animation
  setTimeout(() => {
    coin.remove();
  }, 1500);
}

// Reset form inputs
function resetForm() {
  elements.inputPlatinum.value = 0;
  elements.inputGold.value = 0;
  elements.inputElectrum.value = 0;
  elements.inputSilver.value = 0;
  elements.inputCopper.value = 0;
  elements.transactionNote.value = '';
}

// Render transaction history
function renderTransactions(transactions) {
  if (!transactions || transactions.length === 0) {
    elements.historyList.innerHTML = '<p class="empty-state">No transactions recorded yet...</p>';
    return;
  }

  elements.historyList.innerHTML = transactions.map(t => {
    const typeClass = t.type === 'add' ? 'deposit' : 'withdrawal';
    const typeLabel = t.type === 'add' ? '+ Deposit' : '− Withdrawal';
    const timestamp = formatTimestamp(t.timestamp);

    const amountBadges = [];
    if (t.amounts.platinum > 0) amountBadges.push(`<span class="amount-badge platinum">${t.amounts.platinum} PP</span>`);
    if (t.amounts.gold > 0) amountBadges.push(`<span class="amount-badge gold">${t.amounts.gold} GP</span>`);
    if (t.amounts.electrum > 0) amountBadges.push(`<span class="amount-badge electrum">${t.amounts.electrum} EP</span>`);
    if (t.amounts.silver > 0) amountBadges.push(`<span class="amount-badge silver">${t.amounts.silver} SP</span>`);
    if (t.amounts.copper > 0) amountBadges.push(`<span class="amount-badge copper">${t.amounts.copper} CP</span>`);

    const noteHtml = t.note ? `<div class="transaction-note">"${escapeHtml(t.note)}"</div>` : '';

    return `
      <div class="transaction-item ${typeClass}">
        <div class="transaction-header">
          <span class="transaction-type">${typeLabel}</span>
          <span class="transaction-time">${timestamp}</span>
        </div>
        <div class="transaction-amounts">
          ${amountBadges.join('')}
        </div>
        ${noteHtml}
      </div>
    `;
  }).join('');
}

// Format timestamp for display
function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Clear transaction history
async function clearHistory() {
  if (confirm('Are you sure you want to clear all transaction history?')) {
    await window.walletAPI.clearHistory();
    await loadTransactions();
  }
}

// Reset everything
async function resetAll() {
  if (confirm('Are you sure you want to reset everything? This will clear your balance and all transaction history.')) {
    await window.walletAPI.resetAll();
    currentBalance = { copper: 0, silver: 0, electrum: 0, gold: 0, platinum: 0 };
    updateBalanceDisplay();
    await loadTransactions();
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
