'use client';

import { Position, Trade, Activity, LeaderboardEntry } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/analytics';
import { Section, Badge } from './ui';

interface StrategyAnalysisProps {
  profile: LeaderboardEntry | null;
  positions: Position[];
  trades: Trade[];
  activity: Activity[];
}

interface StrategyInsight {
  type: 'strength' | 'pattern' | 'edge' | 'risk' | 'opportunity';
  title: string;
  description: string;
  confidence: 'high' | 'medium' | 'low';
  icon: string;
}

interface TradingMetrics {
  // Timing
  avgHoldingPeriod: number;
  tradesPerDay: number;
  mostActiveHours: number[];
  
  // Position sizing
  avgPositionSize: number;
  maxPositionSize: number;
  positionSizeVariance: number;
  
  // Entry/Exit
  avgEntryPrice: number;
  avgExitPrice: number;
  buyAtLowPriceRatio: number; // % of buys below 30 cents
  
  // Categories
  categoryConcentration: Record<string, number>;
  topCategory: string;
  categoryWinRates: Record<string, number>;
  
  // Outcomes
  yesVsNoBias: number; // positive = prefers Yes, negative = prefers No
  winRate: number;
  profitFactor: number; // gross profit / gross loss
  
  // Behavior
  contraryIndicator: number; // how often they bet against high-probability outcomes
  earlyMoverScore: number; // how often they enter positions early
  convictionScore: number; // based on position sizing consistency
}

function analyzeTradingMetrics(
  positions: Position[],
  trades: Trade[],
  _activity: Activity[]
): TradingMetrics {
  // Calculate timing metrics
  const timestamps = trades.map(t => t.timestamp).sort((a, b) => a - b);
  const tradingDays = timestamps.length > 1 
    ? (timestamps[timestamps.length - 1] - timestamps[0]) / (24 * 60 * 60)
    : 1;
  const tradesPerDay = trades.length / Math.max(tradingDays, 1);
  
  // Analyze trading hours
  const hourCounts = new Array(24).fill(0);
  trades.forEach(t => {
    const hour = new Date(t.timestamp * 1000).getUTCHours();
    hourCounts[hour]++;
  });
  const mostActiveHours = hourCounts
    .map((count, hour) => ({ hour, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map(h => h.hour);

  // Position sizing
  const positionSizes = positions.map(p => p.size);
  const avgPositionSize = positionSizes.length > 0 
    ? positionSizes.reduce((a, b) => a + b, 0) / positionSizes.length 
    : 0;
  const maxPositionSize = positionSizes.length > 0 ? Math.max(...positionSizes) : 0;
  const variance = positionSizes.length > 1
    ? positionSizes.reduce((acc, s) => acc + Math.pow(s - avgPositionSize, 2), 0) / positionSizes.length
    : 0;
  const positionSizeVariance = Math.sqrt(variance) / (avgPositionSize || 1);

  // Entry price analysis
  const entryPrices = positions.map(p => p.avgPrice).filter(p => p > 0);
  const avgEntryPrice = entryPrices.length > 0
    ? entryPrices.reduce((a, b) => a + b, 0) / entryPrices.length
    : 0;
  
  // Buy at low price ratio (entries below 30 cents)
  const lowPriceBuys = entryPrices.filter(p => p < 0.3).length;
  const buyAtLowPriceRatio = entryPrices.length > 0 
    ? lowPriceBuys / entryPrices.length 
    : 0;

  // Category analysis
  const categoryConcentration: Record<string, number> = {};
  const categoryPnL: Record<string, { wins: number; losses: number; totalPnL: number }> = {};
  
  positions.forEach(p => {
    const category = extractCategory(p.eventSlug || p.slug || '');
    categoryConcentration[category] = (categoryConcentration[category] || 0) + 1;
    
    if (!categoryPnL[category]) {
      categoryPnL[category] = { wins: 0, losses: 0, totalPnL: 0 };
    }
    categoryPnL[category].totalPnL += p.cashPnl || 0;
    if ((p.cashPnl || 0) > 0) {
      categoryPnL[category].wins++;
    } else {
      categoryPnL[category].losses++;
    }
  });

  const topCategory = Object.entries(categoryConcentration)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

  const categoryWinRates: Record<string, number> = {};
  Object.entries(categoryPnL).forEach(([cat, data]) => {
    const total = data.wins + data.losses;
    categoryWinRates[cat] = total > 0 ? (data.wins / total) * 100 : 0;
  });

  // Yes/No bias
  const yesBets = positions.filter(p => p.outcome === 'Yes').length;
  const noBets = positions.filter(p => p.outcome === 'No').length;
  const totalBets = yesBets + noBets;
  const yesVsNoBias = totalBets > 0 ? ((yesBets - noBets) / totalBets) * 100 : 0;

  // Win rate and profit factor
  const winningPositions = positions.filter(p => (p.cashPnl || 0) > 0);
  const losingPositions = positions.filter(p => (p.cashPnl || 0) < 0);
  const winRate = positions.length > 0 ? (winningPositions.length / positions.length) * 100 : 0;
  
  const grossProfit = winningPositions.reduce((acc, p) => acc + (p.cashPnl || 0), 0);
  const grossLoss = Math.abs(losingPositions.reduce((acc, p) => acc + (p.cashPnl || 0), 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

  // Contrary indicator (betting on outcomes with low implied probability)
  const contraryBets = positions.filter(p => p.avgPrice < 0.25).length;
  const contraryIndicator = positions.length > 0 ? (contraryBets / positions.length) * 100 : 0;

  // Early mover score (positions entered at prices far from current)
  const earlyMoves = positions.filter(p => {
    const priceMove = Math.abs((p.curPrice || 0) - (p.avgPrice || 0));
    return priceMove > 0.15; // 15 cent move since entry
  }).length;
  const earlyMoverScore = positions.length > 0 ? (earlyMoves / positions.length) * 100 : 0;

  // Conviction score (based on consistency of sizing)
  const convictionScore = Math.max(0, 100 - (positionSizeVariance * 100));

  return {
    avgHoldingPeriod: 0, // Would need entry timestamps to calculate
    tradesPerDay,
    mostActiveHours,
    avgPositionSize,
    maxPositionSize,
    positionSizeVariance,
    avgEntryPrice,
    avgExitPrice: 0,
    buyAtLowPriceRatio,
    categoryConcentration,
    topCategory,
    categoryWinRates,
    yesVsNoBias,
    winRate,
    profitFactor,
    contraryIndicator,
    earlyMoverScore,
    convictionScore,
  };
}

function generateInsights(
  metrics: TradingMetrics,
  profile: LeaderboardEntry | null,
  positions: Position[]
): StrategyInsight[] {
  const insights: StrategyInsight[] = [];

  // 1. Overall Performance Assessment
  if (profile?.pnl && profile.pnl > 100000) {
    insights.push({
      type: 'strength',
      title: 'Elite Performer',
      description: `With ${formatCurrency(profile.pnl)} in total PnL, this trader is in the top tier of Polymarket performers. Their strategies are worth studying closely.`,
      confidence: 'high',
      icon: '🏆',
    });
  } else if (profile?.pnl && profile.pnl > 10000) {
    insights.push({
      type: 'strength',
      title: 'Consistent Winner',
      description: `${formatCurrency(profile.pnl)} in profits indicates a solid track record. This trader has demonstrated the ability to consistently beat the market.`,
      confidence: 'high',
      icon: '✅',
    });
  }

  // 2. Win Rate Analysis
  if (metrics.winRate >= 60) {
    insights.push({
      type: 'edge',
      title: 'High Win Rate Edge',
      description: `${metrics.winRate.toFixed(1)}% win rate is significantly above average. This trader appears to have strong market selection skills or information edge.`,
      confidence: 'high',
      icon: '🎯',
    });
  } else if (metrics.winRate >= 50) {
    insights.push({
      type: 'pattern',
      title: 'Balanced Approach',
      description: `${metrics.winRate.toFixed(1)}% win rate suggests a balanced strategy. Profits likely come from good position sizing rather than prediction accuracy.`,
      confidence: 'medium',
      icon: '⚖️',
    });
  }

  // 3. Profit Factor
  if (metrics.profitFactor > 2) {
    insights.push({
      type: 'edge',
      title: 'Excellent Risk/Reward',
      description: `Profit factor of ${metrics.profitFactor.toFixed(2)} means this trader makes $${metrics.profitFactor.toFixed(2)} for every $1 lost. This indicates strong trade management.`,
      confidence: 'high',
      icon: '📈',
    });
  }

  // 4. Category Specialization
  const categoryEntries = Object.entries(metrics.categoryConcentration);
  const totalPositions = categoryEntries.reduce((acc, entry) => acc + entry[1], 0);
  const topCategoryPercent = totalPositions > 0 
    ? ((metrics.categoryConcentration[metrics.topCategory] || 0) / totalPositions) * 100 
    : 0;

  if (topCategoryPercent > 50) {
    const categoryWinRate = metrics.categoryWinRates[metrics.topCategory] || 0;
    insights.push({
      type: 'pattern',
      title: `${metrics.topCategory} Specialist`,
      description: `${topCategoryPercent.toFixed(0)}% of positions are in ${metrics.topCategory} markets${categoryWinRate > 50 ? ` with a ${categoryWinRate.toFixed(0)}% win rate` : ''}. This specialization suggests domain expertise.`,
      confidence: 'high',
      icon: metrics.topCategory === 'Politics' ? '🏛️' : metrics.topCategory === 'Crypto' ? '₿' : metrics.topCategory === 'Sports' ? '⚽' : '📊',
    });
  }

  // 5. Contrarian Analysis
  if (metrics.contraryIndicator > 30) {
    insights.push({
      type: 'edge',
      title: 'Contrarian Trader',
      description: `${metrics.contraryIndicator.toFixed(0)}% of positions are on low-probability outcomes (under 25¢). This trader bets against the crowd and may have unique information or analysis.`,
      confidence: 'medium',
      icon: '🔄',
    });
  }

  // 6. Early Mover Advantage
  if (metrics.earlyMoverScore > 40) {
    insights.push({
      type: 'edge',
      title: 'Early Mover Advantage',
      description: `${metrics.earlyMoverScore.toFixed(0)}% of positions have moved 15+ cents since entry. This trader consistently gets in early before major price moves.`,
      confidence: 'high',
      icon: '⚡',
    });
  }

  // 7. Yes/No Bias
  if (Math.abs(metrics.yesVsNoBias) > 30) {
    const biasDirection = metrics.yesVsNoBias > 0 ? 'Yes' : 'No';
    insights.push({
      type: 'pattern',
      title: `${biasDirection} Outcome Bias`,
      description: `Strong preference for ${biasDirection} outcomes (${Math.abs(metrics.yesVsNoBias).toFixed(0)}% bias). This could indicate a specific strategy or market view.`,
      confidence: 'medium',
      icon: biasDirection === 'Yes' ? '👍' : '👎',
    });
  }

  // 8. Low Entry Strategy
  if (metrics.buyAtLowPriceRatio > 0.4) {
    insights.push({
      type: 'edge',
      title: 'Value Buyer Strategy',
      description: `${(metrics.buyAtLowPriceRatio * 100).toFixed(0)}% of entries are below 30¢. This trader hunts for undervalued outcomes with high potential payoffs.`,
      confidence: 'high',
      icon: '💎',
    });
  }

  // 9. Trading Frequency
  if (metrics.tradesPerDay > 5) {
    insights.push({
      type: 'pattern',
      title: 'Active Trader',
      description: `Averaging ${metrics.tradesPerDay.toFixed(1)} trades per day indicates an active, hands-on approach. This trader monitors markets closely and reacts quickly.`,
      confidence: 'medium',
      icon: '⚡',
    });
  } else if (metrics.tradesPerDay < 0.5) {
    insights.push({
      type: 'pattern',
      title: 'Patient Investor',
      description: `Low trading frequency suggests a patient, conviction-based approach. This trader likely does deep research before committing capital.`,
      confidence: 'medium',
      icon: '🧘',
    });
  }

  // 10. Position Sizing Consistency
  if (metrics.convictionScore > 70) {
    insights.push({
      type: 'pattern',
      title: 'Consistent Position Sizing',
      description: `Uniform position sizes indicate disciplined risk management. This trader doesn't let emotions drive sizing decisions.`,
      confidence: 'medium',
      icon: '📏',
    });
  } else if (metrics.convictionScore < 30) {
    insights.push({
      type: 'pattern',
      title: 'Variable Conviction Sizing',
      description: `Highly variable position sizes suggest this trader scales positions based on conviction levels, betting big on high-confidence plays.`,
      confidence: 'medium',
      icon: '📊',
    });
  }

  // 11. Current Portfolio Analysis
  const bigWinners = positions.filter(p => (p.percentPnl || 0) > 100);
  if (bigWinners.length > 0) {
    const bestPosition = bigWinners.sort((a, b) => (b.percentPnl || 0) - (a.percentPnl || 0))[0];
    insights.push({
      type: 'opportunity',
      title: 'Big Winner in Portfolio',
      description: `"${bestPosition.title}" is up ${formatPercent(bestPosition.percentPnl || 0)}. Consider watching this market for the trader's exit strategy.`,
      confidence: 'high',
      icon: '🚀',
    });
  }

  // 12. Risk Warning
  const bigLosers = positions.filter(p => (p.percentPnl || 0) < -50);
  if (bigLosers.length > 2) {
    insights.push({
      type: 'risk',
      title: 'Unrealized Losses',
      description: `${bigLosers.length} positions are down more than 50%. This trader either has strong conviction or is holding underwater positions.`,
      confidence: 'medium',
      icon: '⚠️',
    });
  }

  return insights;
}

function extractCategory(slug: string): string {
  const lowerSlug = slug.toLowerCase();
  
  if (lowerSlug.includes('trump') || lowerSlug.includes('biden') || 
      lowerSlug.includes('election') || lowerSlug.includes('president') ||
      lowerSlug.includes('congress') || lowerSlug.includes('senate') ||
      lowerSlug.includes('republican') || lowerSlug.includes('democrat')) {
    return 'Politics';
  }
  if (lowerSlug.includes('bitcoin') || lowerSlug.includes('ethereum') || 
      lowerSlug.includes('crypto') || lowerSlug.includes('btc') || 
      lowerSlug.includes('eth') || lowerSlug.includes('solana')) {
    return 'Crypto';
  }
  if (lowerSlug.includes('nba') || lowerSlug.includes('nfl') || 
      lowerSlug.includes('mlb') || lowerSlug.includes('soccer') ||
      lowerSlug.includes('football') || lowerSlug.includes('basketball') ||
      lowerSlug.includes('super-bowl') || lowerSlug.includes('world-cup')) {
    return 'Sports';
  }
  if (lowerSlug.includes('fed') || lowerSlug.includes('rate') || 
      lowerSlug.includes('inflation') || lowerSlug.includes('gdp') ||
      lowerSlug.includes('recession') || lowerSlug.includes('interest')) {
    return 'Economics';
  }
  if (lowerSlug.includes('ai') || lowerSlug.includes('openai') || 
      lowerSlug.includes('google') || lowerSlug.includes('apple') ||
      lowerSlug.includes('meta') || lowerSlug.includes('microsoft')) {
    return 'Tech';
  }
  
  return 'Other';
}

export function StrategyAnalysis({ profile, positions, trades, activity }: StrategyAnalysisProps) {
  if (positions.length === 0 && trades.length === 0) {
    return null;
  }

  const metrics = analyzeTradingMetrics(positions, trades, activity);
  const insights = generateInsights(metrics, profile, positions);

  const typeColors: Record<string, string> = {
    strength: 'border-green-500/30 bg-green-500/5',
    edge: 'border-primary/30 bg-primary/5',
    pattern: 'border-blue-500/30 bg-blue-500/5',
    risk: 'border-red-500/30 bg-red-500/5',
    opportunity: 'border-yellow-500/30 bg-yellow-500/5',
  };

  const confidenceColors: Record<string, string> = {
    high: 'text-primary',
    medium: 'text-yellow-400',
    low: 'text-gray-400',
  };

  return (
    <div className="space-y-6">
      {/* Strategy Summary */}
      <Section title="Strategy Analysis" icon="🧠" highlight>
        <div className="mb-6">
          <p className="text-gray-300 leading-relaxed">
            Based on analysis of {positions.length} positions and {trades.length} trades, 
            here are the key insights about this trader's strategy and potential edge:
          </p>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border ${typeColors[insight.type]} transition-all hover:scale-[1.01]`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{insight.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-white">{insight.title}</h4>
                    <span className={`text-xs ${confidenceColors[insight.confidence]}`}>
                      {insight.confidence} confidence
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {insight.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Key Metrics Summary */}
      <Section title="Trading Metrics" icon="📊">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricBox 
            label="Win Rate" 
            value={`${metrics.winRate.toFixed(1)}%`}
            good={metrics.winRate >= 50}
          />
          <MetricBox 
            label="Profit Factor" 
            value={metrics.profitFactor === Infinity ? '∞' : metrics.profitFactor.toFixed(2)}
            good={metrics.profitFactor > 1}
          />
          <MetricBox 
            label="Avg Entry Price" 
            value={`${(metrics.avgEntryPrice * 100).toFixed(0)}¢`}
          />
          <MetricBox 
            label="Contrarian Score" 
            value={`${metrics.contraryIndicator.toFixed(0)}%`}
          />
          <MetricBox 
            label="Early Mover Score" 
            value={`${metrics.earlyMoverScore.toFixed(0)}%`}
            good={metrics.earlyMoverScore > 30}
          />
          <MetricBox 
            label="Yes/No Bias" 
            value={`${metrics.yesVsNoBias > 0 ? '+' : ''}${metrics.yesVsNoBias.toFixed(0)}%`}
          />
          <MetricBox 
            label="Trades/Day" 
            value={metrics.tradesPerDay.toFixed(1)}
          />
          <MetricBox 
            label="Top Category" 
            value={metrics.topCategory}
          />
        </div>
      </Section>

      {/* Copy Trading Potential */}
      {profile?.pnl && profile.pnl > 10000 && (
        <Section title="Copy Trading Potential" icon="🎯">
          <div className="space-y-4">
            <p className="text-gray-300">
              If you're considering following this trader's positions, here are the current high-conviction plays:
            </p>
            <div className="space-y-2">
              {positions
                .filter(p => p.size > metrics.avgPositionSize * 1.5)
                .sort((a, b) => b.size - a.size)
                .slice(0, 5)
                .map((pos, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-white/[0.02] rounded-lg">
                    <Badge variant={pos.outcome === 'Yes' ? 'success' : 'danger'}>
                      {pos.outcome}
                    </Badge>
                    <span className="flex-1 text-sm text-white truncate">{pos.title}</span>
                    <span className="text-xs text-gray-400">
                      Size: {pos.size.toFixed(0)} @ {(pos.avgPrice * 100).toFixed(0)}¢
                    </span>
                    <span className={`text-sm font-semibold ${(pos.cashPnl || 0) >= 0 ? 'text-primary' : 'text-red-400'}`}>
                      {formatCurrency(pos.cashPnl)}
                    </span>
                  </div>
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-4">
              ⚠️ This is not financial advice. Past performance does not guarantee future results.
            </p>
          </div>
        </Section>
      )}
    </div>
  );
}

function MetricBox({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="p-3 bg-white/[0.02] rounded-lg text-center">
      <div className={`text-xl font-bold ${good === true ? 'text-primary' : good === false ? 'text-red-400' : 'text-white'}`}>
        {value}
      </div>
      <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
    </div>
  );
}
