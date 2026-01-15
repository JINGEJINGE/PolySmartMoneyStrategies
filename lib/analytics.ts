import { Position, Trade, Activity, AnalyticsMetrics, LeaderboardEntry } from './types';

export function calculateMetrics(
  profile: LeaderboardEntry | null,
  positions: Position[],
  trades: Trade[],
  _activity: Activity[]
): AnalyticsMetrics {
  // Basic counts
  const openPositionsCount = positions.length;
  const totalTradesCount = trades.length;

  // PnL and Volume from profile or calculated
  const totalPnl = profile?.pnl || positions.reduce((sum, p) => sum + (p.cashPnl || 0), 0);
  const totalVolume = profile?.vol || trades.reduce((sum, t) => sum + (t.size * t.price), 0);

  // Win rate from positions
  const winningPositions = positions.filter(p => p.cashPnl > 0);
  const winRate = positions.length > 0 
    ? (winningPositions.length / positions.length) * 100 
    : 0;

  // Average position size
  const avgPositionSize = positions.length > 0
    ? positions.reduce((sum, p) => sum + p.size, 0) / positions.length
    : 0;

  // Average trade size
  const avgTradeSize = trades.length > 0
    ? trades.reduce((sum, t) => sum + t.size, 0) / trades.length
    : 0;

  // Largest win and loss
  const sortedByPnl = [...positions].sort((a, b) => b.cashPnl - a.cashPnl);
  const largestWin = sortedByPnl.length > 0 && sortedByPnl[0].cashPnl > 0 ? sortedByPnl[0] : null;
  const largestLoss = sortedByPnl.length > 0 && sortedByPnl[sortedByPnl.length - 1].cashPnl < 0 
    ? sortedByPnl[sortedByPnl.length - 1] 
    : null;

  // Buy/Sell counts
  const buyCount = trades.filter(t => t.side === 'BUY').length;
  const sellCount = trades.filter(t => t.side === 'SELL').length;

  // Category breakdown (based on event slugs)
  const categoryBreakdown: Record<string, number> = {};
  positions.forEach(p => {
    const category = extractCategory(p.eventSlug || p.slug || '');
    categoryBreakdown[category] = (categoryBreakdown[category] || 0) + 1;
  });

  // Recent activity
  const now = Date.now() / 1000;
  const recentTrades = trades.filter(t => now - t.timestamp < 30 * 24 * 60 * 60);
  const oldestRecent = recentTrades.length > 0 
    ? Math.min(...recentTrades.map(t => t.timestamp))
    : now;
  const recentActivityDays = Math.ceil((now - oldestRecent) / (24 * 60 * 60));

  return {
    totalPnl,
    totalVolume,
    openPositionsCount,
    totalTradesCount,
    winRate,
    avgPositionSize,
    avgTradeSize,
    largestWin,
    largestLoss,
    buyCount,
    sellCount,
    categoryBreakdown,
    recentActivityDays,
  };
}

function extractCategory(slug: string): string {
  const lowerSlug = slug.toLowerCase();
  
  if (lowerSlug.includes('trump') || lowerSlug.includes('biden') || 
      lowerSlug.includes('election') || lowerSlug.includes('president') ||
      lowerSlug.includes('congress') || lowerSlug.includes('senate')) {
    return 'Politics';
  }
  if (lowerSlug.includes('bitcoin') || lowerSlug.includes('ethereum') || 
      lowerSlug.includes('crypto') || lowerSlug.includes('btc') || 
      lowerSlug.includes('eth')) {
    return 'Crypto';
  }
  if (lowerSlug.includes('nba') || lowerSlug.includes('nfl') || 
      lowerSlug.includes('mlb') || lowerSlug.includes('soccer') ||
      lowerSlug.includes('football') || lowerSlug.includes('basketball')) {
    return 'Sports';
  }
  if (lowerSlug.includes('fed') || lowerSlug.includes('rate') || 
      lowerSlug.includes('inflation') || lowerSlug.includes('gdp')) {
    return 'Economics';
  }
  if (lowerSlug.includes('ai') || lowerSlug.includes('tech') || 
      lowerSlug.includes('openai') || lowerSlug.includes('google')) {
    return 'Tech';
  }
  
  return 'Other';
}

export function formatCurrency(num: number | undefined | null): string {
  if (num === undefined || num === null) return '$0';
  const absNum = Math.abs(num);
  if (absNum >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
  if (absNum >= 1000) return `$${(num / 1000).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
}

export function formatPercent(num: number | undefined | null): string {
  if (num === undefined || num === null) return '0%';
  return `${num >= 0 ? '+' : ''}${num.toFixed(1)}%`;
}

export function formatDate(timestamp: number | undefined | null): string {
  if (!timestamp) return 'N/A';
  const ts = timestamp > 1e12 ? timestamp : timestamp * 1000;
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimeAgo(timestamp: number): string {
  const now = Date.now() / 1000;
  const diff = now - timestamp;
  
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  
  return formatDate(timestamp);
}

export function truncateAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
