const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const DerivBot = require('./bot/derivBot');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let bot = null;
let botStats = {
  balance: 0,
  totalStake: 0,
  totalPayout: 0,
  contractsWon: 0,
  contractsLost: 0,
  totalProfit: 0,
  runsCompleted: 0,
  isRunning: false,
  transactions: []
};

// Initialize bot
app.post('/api/bot/init', (req, res) => {
  const { apiToken, accountType } = req.body;
  
  if (!apiToken) {
    return res.status(400).json({ error: 'API token required' });
  }

  try {
    bot = new DerivBot(apiToken, accountType || 'real');
    res.json({ message: 'Bot initialized successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start bot
app.post('/api/bot/start', async (req, res) => {
  if (!bot) {
    return res.status(400).json({ error: 'Bot not initialized' });
  }

  try {
    botStats.isRunning = true;
    bot.start();
    
    bot.on('trade', (trade) => {
      botStats.transactions.push(trade);
      botStats.runsCompleted++;
      
      if (trade.won) {
        botStats.contractsWon++;
        botStats.totalProfit += trade.profit;
      } else {
        botStats.contractsLost++;
        botStats.totalProfit -= trade.stake;
      }
      
      botStats.totalStake += trade.stake;
      botStats.totalPayout += trade.payout;
      
      io.emit('trade-update', { trade, stats: botStats });
    });

    bot.on('error', (error) => {
      botStats.isRunning = false;
      io.emit('bot-error', { error: error.message });
    });

    res.json({ message: 'Bot started', stats: botStats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stop bot
app.post('/api/bot/stop', (req, res) => {
  if (!bot) {
    return res.status(400).json({ error: 'Bot not initialized' });
  }

  try {
    botStats.isRunning = false;
    bot.stop();
    res.json({ message: 'Bot stopped', stats: botStats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get stats
app.get('/api/bot/stats', (req, res) => {
  res.json(botStats);
});

// Reset bot
app.post('/api/bot/reset', (req, res) => {
  botStats = {
    balance: 0,
    totalStake: 0,
    totalPayout: 0,
    contractsWon: 0,
    contractsLost: 0,
    totalProfit: 0,
    runsCompleted: 0,
    isRunning: false,
    transactions: []
  };
  res.json({ message: 'Stats reset', stats: botStats });
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('initial-stats', botStats);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Deriv Bot Server running on http://localhost:${PORT}`);
  console.log('Dashboard available at http://localhost:' + PORT);
});
