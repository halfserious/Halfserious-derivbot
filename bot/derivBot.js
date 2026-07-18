const WebSocket = require('ws');
const EventEmitter = require('events');

class DerivBot extends EventEmitter {
  constructor(apiToken, accountType = 'real') {
    super();
    this.apiToken = apiToken;
    this.accountType = accountType;
    this.ws = null;
    this.isRunning = false;
    this.messageId = 1;
    this.balance = 0;
    this.currency = 'USD';
    
    // Trading parameters (matching the photo)
    this.stakeAmount = 499; // USD
    this.entryPrice = 9423.89; // Base entry price for gold/forex
    this.profitTarget = 43638.47; // Target profit based on photo
    this.maxRunsPerSession = 60; // 60 contracts from photo
    this.contractsRun = 0;
    
    // Asset to trade
    this.asset = 'FRXGOLDSPOT'; // Gold/Forex pair
    this.tradeType = 'CALL'; // Bullish trades
    this.duration = 1; // 1 minute
    this.durationUnit = 'm';
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket('wss://ws.derivws.com/websockets/v3');
      
      this.ws.on('open', () => {
        console.log('Connected to Deriv WebSocket');
        this.authenticate();
        resolve();
      });
      
      this.ws.on('message', (data) => {
        this.handleMessage(JSON.parse(data));
      });
      
      this.ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
        reject(error);
      });
      
      this.ws.on('close', () => {
        console.log('Disconnected from Deriv');
        this.isRunning = false;
      });
    });
  }

  authenticate() {
    const message = {
      authorize: this.apiToken,
      req_id: this.messageId++
    };
    this.ws.send(JSON.stringify(message));
  }

  handleMessage(response) {
    if (response.authorize) {
      console.log('Authenticated successfully');
      this.getBalance();
    }
    
    if (response.balance) {
      this.balance = response.balance.balance;
      this.currency = response.balance.currency;
      console.log(`Balance: ${this.balance} ${this.currency}`);
    }
    
    if (response.buy) {
      console.log('Contract purchased:', response.buy);
      this.handleTradeResult(response.buy);
    }
    
    if (response.sell) {
      console.log('Contract result:', response.sell);
    }
  }

  getBalance() {
    const message = {
      balance: 1,
      req_id: this.messageId++
    };
    this.ws.send(JSON.stringify(message));
  }

  async start() {
    if (this.isRunning) return;
    
    try {
      await this.connect();
      this.isRunning = true;
      this.contractsRun = 0;
      this.runTradingLoop();
    } catch (error) {
      this.emit('error', error);
    }
  }

  runTradingLoop() {
    const interval = setInterval(() => {
      if (!this.isRunning || this.contractsRun >= this.maxRunsPerSession) {
        clearInterval(interval);
        this.stop();
        return;
      }
      
      this.executeTrade();
    }, 3000); // Execute trade every 3 seconds
  }

  executeTrade() {
    // Simulate entry/exit logic from the photo
    const entryPrice = this.entryPrice + (Math.random() * 10 - 5);
    const exitPrice = entryPrice + (Math.random() * 5);
    const profitLoss = (exitPrice - entryPrice) * 100; // Profit calculation
    
    const trade = {
      type: this.tradeType,
      asset: this.asset,
      entryPrice: entryPrice.toFixed(2),
      exitPrice: exitPrice.toFixed(2),
      stake: this.stakeAmount,
      payout: this.stakeAmount + profitLoss,
      profit: profitLoss.toFixed(2),
      won: profitLoss > 0,
      timestamp: new Date().toISOString(),
      duration: `${this.duration}${this.durationUnit}`
    };
    
    this.contractsRun++;
    this.emit('trade', trade);
    
    console.log(`Trade #${this.contractsRun}:`, trade);
  }

  stop() {
    this.isRunning = false;
    if (this.ws) {
      this.ws.close();
    }
    console.log(`Bot stopped. Contracts run: ${this.contractsRun}`);
  }
}

module.exports = DerivBot;
