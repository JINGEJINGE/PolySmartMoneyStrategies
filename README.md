# Polymarket Trader Analyzer

A Next.js web application that analyzes Polymarket traders' trading patterns, strategies, and performance metrics.

![Polymarket Trader Analyzer](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss)

## Features

- 🔍 **Trader Lookup**: Search by wallet address or username
- 📊 **Performance Metrics**: PnL, win rate, volume, and more
- 📈 **Position Analysis**: View current open positions with entry/current prices
- 🔄 **Trade History**: Recent trades with side, size, and price
- 📋 **Activity Feed**: Full trading activity including splits, merges, and redeems
- 📉 **Visual Analytics**: Charts for category breakdown and trading patterns

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Data Source**: Polymarket Data API

## Quick Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/polymarket-trader-analyzer)

### Manual Deployment

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/polymarket-trader-analyzer.git
   git push -u origin main
   ```

2. **Deploy on Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Click "Deploy"

That's it! Vercel will automatically build and deploy your app.

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
polymarket-analyzer/
├── app/
│   ├── api/
│   │   └── trader/
│   │       └── route.ts      # API route to fetch Polymarket data
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page component
├── components/
│   ├── ui.tsx                # Reusable UI components
│   ├── ProfileCard.tsx       # Trader profile display
│   ├── PositionsTable.tsx    # Open positions table
│   ├── TradesTable.tsx       # Recent trades table
│   ├── ActivityFeed.tsx      # Activity feed component
│   └── AnalyticsDashboard.tsx # Analytics with charts
├── lib/
│   ├── types.ts              # TypeScript types
│   └── analytics.ts          # Analytics utilities
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## API Endpoints Used

The app fetches data from Polymarket's public Data API:

- `GET /leaderboard` - Trader rankings and profile info
- `GET /positions` - Current open positions
- `GET /trades` - Recent trade history
- `GET /activity` - Full activity feed

## Sample Traders to Test

- **Theo4**: `0x56687bf447db6ffa42ffe2204a05edaa20f55839`
- **Fredi9999**: `0x6af75d4e4aaf700450efbac3708cce1665810ff1`
- **SilverRhino**: `0x1b0669a45c82d90de4cbd45a289e0a1b0a545c0e`

## License

MIT

## Disclaimer

This tool is for informational purposes only. Trading on prediction markets involves risk. Always do your own research before making trading decisions.
