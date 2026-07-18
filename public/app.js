const socket = io();
let bot = null;
let botStats = {
  balance: 247286.40,
  totalStake: 0,
  totalPayout: 0,
  contractsWon: 0,
  contractsLost: 0,
  totalProfit: 0,
  runsCompleted: 0,
  isRunning: false,
  transactions: []
};

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const tabName = tab.dataset.tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tabName).classList.add('active');
  });
});

// Button Event Listeners
document.getElementById('initBtn').addEventListener('click', initBot);
document.getElementById('runBtn').addEventListener('click', startBot);
document.getElementById('stopBtn').addEventListener('click', stopBot);
document.getElementById('resetBtn').addEventListener('click', resetBot);

// Initialize Bot
async function initBot() {
  const apiToken = document.getElementById('apiToken').value;
  const accountType = document.getElementById('accountType').value;
  
  if (!apiToken) {
    alert('Please enter your API token');
    return;
  }
  
  try {
    const response = await fetch('/api/bot/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiToken, accountType })
    });
    
    if (response.ok) {
      alert('Bot initialized successfully!');
      document.getElementById('runBtn').disabled = false;
      document.getElementById('apiToken').disabled = true;
    } else {
      alert('Failed to initialize bot');
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Start Bot
async function startBot() {
  try {
    const response = await fetch('/api/bot/start', { method: 'POST' });
    if (response.ok) {
      document.getElementById('runBtn').disabled = true;
      document.getElementById('stopBtn').disabled = false;
      document.getElementById('botStatus').textContent = '▶ Bot is running...';
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Stop Bot
async function stopBot() {
  try {
    const response = await fetch('/api/bot/stop', { method: 'POST' });
    if (response.ok) {
      document.getElementById('runBtn').disabled = false;
      document.getElementById('stopBtn').disabled = true;
      document.getElementById('botStatus').textContent = 'Bot stopped';
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Reset Stats
async function resetBot() {
  try {
    const response = await fetch('/api/bot/reset', { method: 'POST' });
    if (response.ok) {
      botStats = {
        balance: 247286.40,
        totalStake: 0,
        totalPayout: 0,
        contractsWon: 0,
        contractsLost: 0,
        totalProfit: 0,
        runsCompleted: 0,
        isRunning: false,
        transactions: []
      };
      updateDashboard();
      alert('Stats reset successfully!');
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Update Dashboard
function updateDashboard() {
  document.getElementById('balance').textContent = `${botStats.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  document.getElementById('totalStake').textContent = `${botStats.totalStake.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  document.getElementById('totalPayout').textContent = `${botStats.totalPayout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  document.getElementById('noOfRuns').textContent = botStats.runsCompleted;
  document.getElementById('contractsWon').textContent = botStats.contractsWon;
  document.getElementById('contractsLost').textContent = botStats.contractsLost;
  
  const profit = botStats.totalProfit >= 0 ? '+' : '';
  document.getElementById('totalProfit').textContent = `${profit}${botStats.totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  
  // Update transactions table
  const tbody = document.getElementById('transactionsBody');
  tbody.innerHTML = '';
  
  botStats.transactions.slice(-10).forEach(trade => {
    const row = tbody.insertRow();
    row.innerHTML = `
      <td>${trade.won ? '📊' : '📉'}</td>
      <td>${trade.entryPrice}</td>
      <td>${trade.stake} USD / <span class="${trade.won ? 'profit' : 'loss'}">${trade.won ? '+' : ''}${trade.profit} USD</span></td>
    `;
  });
  
  // Update full transactions tab
  const fullTbody = document.getElementById('allTransactionsBody');
  fullTbody.innerHTML = '';
  
  botStats.transactions.forEach(trade => {
    const row = fullTbody.insertRow();
    row.innerHTML = `
      <td>${new Date(trade.timestamp).toLocaleTimeString()}</td>
      <td>${trade.asset}</td>
      <td>${trade.entryPrice}</td>
      <td>${trade.exitPrice}</td>
      <td><span class="${trade.won ? 'profit' : 'loss'}">${trade.won ? '✓' : '✗'} ${trade.profit}</span></td>
    `;
  });
}

// WebSocket Events
socket.on('initial-stats', (stats) => {
  botStats = stats;
  updateDashboard();
});

socket.on('trade-update', (data) => {
  botStats = data.stats;
  updateDashboard();
  console.log('Trade executed:', data.trade);
});

socket.on('bot-error', (data) => {
  alert('Bot Error: ' + data.error);
  document.getElementById('botStatus').textContent = 'Error: ' + data.error;
});

// Initial dashboard update
updateDashboard();
