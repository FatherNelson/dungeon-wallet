# Dungeon Wallet

A fantasy-themed currency tracker for Dungeons & Dragons. Track your party's treasure with this elegant ledger-style Electron app.

## Features

- **Currency tracking**: Copper (CP), Silver (SP), Electrum (EP), Gold (GP), Platinum (PP)
- **Auto-conversion**: Automatically converts to highest denominations (e.g., 10 CP → 1 SP)
- **Deposit/Withdraw**: Toggle between adding and subtracting currency
- **Animated coins**: Coins fall on deposits, rise on withdrawals
- **Transaction history**: Shows all transactions with timestamps
- **Optional notes**: Add notes like "Loot from goblin camp"
- **Persistent storage**: Balance and history saved between sessions
- **Fantasy styling**: Parchment texture, ornate borders, coin designs

## Project Structure

```
dungeon-wallet/
├── assets/
│   └── icon.svg         # App icon (SVG base)
├── main.js              # Electron main process
├── preload.js           # Secure IPC bridge
├── index.html           # UI layout
├── renderer.js          # App logic & currency math
├── styles.css           # Fantasy ledger styling
├── package.json         # Project config
└── .gitignore
```

## Installation

```bash
npm install
```

## Commands

```bash
npm start           # Run the app
npm run build:win   # Build for Windows
npm run build:mac   # Build for macOS
npm run build:linux # Build for Linux
npm run build:all   # Build for all platforms
```

## Icons for Production Builds

For production builds, convert `assets/icon.svg` to:

- `icon.ico` (256x256) for Windows
- `icon.icns` for macOS
- `icon.png` (512x512) for Linux

You can use tools like https://convertio.co or ImageMagick to convert the SVG.

## Currency Conversion Rates

| Currency | Value in Copper |
|----------|-----------------|
| 1 CP     | 1               |
| 1 SP     | 10              |
| 1 EP     | 50              |
| 1 GP     | 100             |
| 1 PP     | 1000            |
