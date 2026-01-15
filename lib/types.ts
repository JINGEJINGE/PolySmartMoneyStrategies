export interface LeaderboardEntry {
  rank: string;
  proxyWallet: string;
  userName?: string;
  name?: string;
  pseudonym?: string;
  vol: number;
  pnl: number;
  profileImage?: string;
  xUsername?: string;
  verifiedBadge?: boolean;
}

export interface Position {
  asset: string;
  conditionId: string;
  size: number;
  avgPrice: number;
  initialValue: number;
  currentValue: number;
  cashPnl: number;
  percentPnl: number;
  totalBought?: number;
  realizedPnl?: number;
  curPrice: number;
  title: string;
  slug: string;
  outcome: string;
  outcomeIndex: number;
  icon?: string;
  eventSlug?: string;
  redeemable?: boolean;
  oppositeOutcome?: string;
  oppositeAsset?: string;
}

export interface Trade {
  proxyWallet: string;
  side: 'BUY' | 'SELL';
  asset: string;
  conditionId: string;
  size: number;
  price: number;
  timestamp: number;
  title: string;
  slug: string;
  outcome: string;
  outcomeIndex: number;
  icon?: string;
  eventSlug?: string;
  transactionHash?: string;
  name?: string;
  pseudonym?: string;
  profileImage?: string;
}

export interface Activity {
  type?: 'TRADE' | 'SPLIT' | 'MERGE' | 'REDEEM' | 'REWARD' | 'CONVERSION';
  side?: 'BUY' | 'SELL';
  size?: number;
  price?: number;
  timestamp: number;
  title?: string;
  slug?: string;
  outcome?: string;
  conditionId?: string;
  asset?: string;
  transactionHash?: string;
}

export interface TraderData {
  success: boolean;
  walletAddress: string;
  profile: LeaderboardEntry | null;
  positions: Position[];
  trades: Trade[];
  activity: Activity[];
  errors: {
    leaderboard: string | null;
    positions: string | null;
    trades: string | null;
    activity: string | null;
    gamma: string | null;
  };
}

export interface AnalyticsMetrics {
  totalPnl: number;
  totalVolume: number;
  openPositionsCount: number;
  totalTradesCount: number;
  winRate: number;
  avgPositionSize: number;
  avgTradeSize: number;
  largestWin: Position | null;
  largestLoss: Position | null;
  buyCount: number;
  sellCount: number;
  categoryBreakdown: Record<string, number>;
  recentActivityDays: number;
}
