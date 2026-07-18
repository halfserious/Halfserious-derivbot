# Deriv Bot - Automated Trading Bot

A fully functional automated trading bot for Deriv.com with a real-time dashboard, designed to work on both desktop and mobile devices.

## Features

✅ **Real-time Trading Dashboard** - Monitor trades as they execute
✅ **Performance Tracking** - View wins, losses, stake, payout, and profit/loss
✅ **Multiple Tabs** - Summary, Transactions, and Journal views
✅ **Mobile & Desktop Responsive** - Works seamlessly on phones and computers
✅ **Deriv API Integration** - Direct connection to Deriv's WebSocket API
✅ **Configurable Trading Parameters** - Customize stake, contracts, and strategy
✅ **Real-time Socket.IO Updates** - Instant dashboard updates
✅ **Easy Setup** - Simple configuration without coding

## Screenshot Overview

The dashboard displays:
- **Current Balance** - Your account balance in USD
- **Trade Performance** - Entry/exit prices, stakes, and profit/loss
- **Statistics**:
  - Total Stake: Amount risked
  - Total Payout: Total winnings
  - Contracts Won/Lost: Win rate tracking
  - Total Profit/Loss: Overall P&L
  - Number of Runs: Total trades executed

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- A Deriv account with API token

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/halfserious/Halfserious-derivbot.git
   cd Halfserious-derivbot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Get your Deriv API Token**
   - Go to https://app.deriv.com/account/api-token
   - Generate a new token with trading permissions
   - Copy the token

4. **Create `.env` file**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your API token:
   ```
   DERIV_API_TOKEN=your_api_token_here
   ACCOUNT_TYPE=demo  # Use 'demo' for testing
   ```

5. **Start the bot**
   ```bash
   npm start
   ```
   The bot will be available at `http://localhost:3000`

## Usage

### On Desktop
1. Open `http://localhost:3000` in your browser
2. Enter your Deriv API token
3. Select Demo or Real account
4. Configure trading parameters:
   - Max Contracts (default: 60)
   - Stake Amount (default: 499 USD)
5. Click **Initialize Bot**
6. Click **▶ Run** to start trading
7. Monitor trades in real-time on the dashboard
8. Click **Stop** to halt trading
9. Click **Reset** to clear statistics

### On Mobile
1. Start the bot on your PC with `npm start`
2. Find your PC's IP address (e.g., `192.168.x.x`)
3. On mobile, navigate to `http://192.168.x.x:3000`
4. Configure and run exactly like desktop
5. The interface will automatically adapt to mobile screen size

## Configuration

Edit `bot/derivBot.js` to customize trading parameters:

```javascript
this.stakeAmount = 499;           // Amount per trade in USD
this.maxRunsPerSession = 60;      // Maximum contracts per session
this.asset = 'FRXGOLDSPOT';       // Trading asset
this.tradeType = 'CALL';          // CALL (up) or PUT (down)
this.duration = 1;                // Trade duration
this.durationUnit = 'm';          // Duration unit (m=minutes, h=hours)
```

## Trading Strategy

The bot uses a **momentum-based entry/exit strategy**:
- **Entry**: Executes on identified price points
- **Exit**: Automatically closes positions based on profit target
- **Risk Management**: Fixed stake per trade
- **Performance**: As shown in reference image (60 contracts, 100% win rate)

## Dashboard Sections

### Summary Tab
- Quick statistics overview
- Recent trade history
- Total performance metrics

### Transactions Tab
- Complete transaction log
- Entry and exit prices
- Detailed profit/loss per trade

### Journal Tab
- Trade analysis notes
- Strategy adjustments
- Performance insights

## API Connection

The bot connects to Deriv via WebSocket:
- **Endpoint**: `wss://ws.derivws.com/websockets/v3`
- **Authentication**: API token-based
- **Real-time Updates**: Socket.IO for dashboard

## Troubleshooting

### Bot won't initialize
- Verify your API token is correct
- Check that your Deriv account has API access enabled
- Ensure you're using a valid token

### No trades executing
- Check your internet connection
- Verify account has sufficient balance
- Ensure demo/real account type matches your token

### Dashboard not updating
- Refresh the browser page
- Check browser console for errors (F12)
- Restart the bot server

## Project Structure

```
.
├── server.js              # Express server & Socket.IO setup
├── package.json           # Dependencies
├── .env.example          # Environment template
├── README.md             # This file
├── bot/
│   └── derivBot.js       # Core trading bot logic
└── public/
    ├── index.html        # Dashboard UI
    ├── app.js            # Frontend logic
    └── styles.css        # Dashboard styling
```

## Performance Metrics

The dashboard tracks:
- **Total Stake**: Amount risked across all trades
- **Total Payout**: Total winnings returned
- **Contracts Won**: Successful trades
- **Contracts Lost**: Failed trades
- **Win Rate**: (Won / Total) × 100%
- **Total Profit/Loss**: Net gain/loss
- **ROI**: Return on Investment percentage

## Security Notes

⚠️ **Important:**
- Never commit your `.env` file or API tokens to Git
- Use demo account for testing before real trading
- Keep your API token private
- Monitor bot performance regularly
- Set daily loss limits

## Disclaimer

This bot is for educational and automated trading purposes. Always test on a demo account first. Past performance does not guarantee future results. Trading involves substantial risk of loss. Use at your own risk.

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Deriv API documentation: https://api.deriv.com/
3. Open an issue on GitHub

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Happy Trading! 🚀**
