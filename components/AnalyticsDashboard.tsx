'use client';

import { AnalyticsMetrics } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/analytics';
import { StatCard, Section, Card } from './ui';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface AnalyticsDashboardProps {
  metrics: AnalyticsMetrics;
}

const COLORS = ['#00d4aa', '#00a885', '#006655', '#004433', '#3b82f6', '#8b5cf6'];

export function AnalyticsDashboard({ metrics }: AnalyticsDashboardProps) {
  // Prepare category data for pie chart
  const categoryData = Object.entries(metrics.categoryBreakdown).map(([name, value]) => ({
    name,
    value,
  }));

  // Prepare buy/sell data for bar chart
  const buySellData = [
    { name: 'Buys', value: metrics.buyCount, fill: '#00d4aa' },
    { name: 'Sells', value: metrics.sellCount, fill: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total PnL"
          value={formatCurrency(metrics.totalPnl)}
          icon="💰"
          trend={metrics.totalPnl >= 0 ? 'up' : 'down'}
        />
        <StatCard
          label="Win Rate"
          value={`${metrics.winRate.toFixed(1)}%`}
          icon="🎯"
          trend={metrics.winRate >= 50 ? 'up' : 'down'}
        />
        <StatCard
          label="Open Positions"
          value={metrics.openPositionsCount}
          icon="📈"
        />
        <StatCard
          label="Total Trades"
          value={metrics.totalTradesCount}
          icon="🔄"
          subValue={`${metrics.buyCount} buys, ${metrics.sellCount} sells`}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        {categoryData.length > 0 && (
          <Section title="Category Breakdown" icon="📊">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#1a1a2e',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {/* Buy/Sell Distribution */}
        <Section title="Trading Activity" icon="📈">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={buySellData} layout="vertical">
                <XAxis type="number" stroke="#666" />
                <YAxis type="category" dataKey="name" stroke="#666" width={60} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {buySellData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Avg Position Size"
          value={metrics.avgPositionSize.toFixed(2)}
          icon="📦"
        />
        <StatCard
          label="Avg Trade Size"
          value={metrics.avgTradeSize.toFixed(2)}
          icon="📏"
        />
        <StatCard
          label="Active Days"
          value={`${metrics.recentActivityDays}d`}
          icon="📅"
          subValue="in last 30 days"
        />
      </div>

      {/* Largest Win/Loss */}
      {(metrics.largestWin || metrics.largestLoss) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.largestWin && (
            <Card highlight>
              <div className="flex items-start gap-4">
                <div className="text-3xl">🏆</div>
                <div>
                  <div className="text-sm text-gray-400 mb-1">Largest Win</div>
                  <div className="text-xl font-bold text-primary mb-1">
                    {formatCurrency(metrics.largestWin.cashPnl)}
                    <span className="text-sm text-gray-500 ml-2">
                      ({formatPercent(metrics.largestWin.percentPnl)})
                    </span>
                  </div>
                  <div className="text-sm text-gray-300 truncate max-w-[300px]">
                    {metrics.largestWin.title}
                  </div>
                </div>
              </div>
            </Card>
          )}
          {metrics.largestLoss && (
            <Card>
              <div className="flex items-start gap-4">
                <div className="text-3xl">📉</div>
                <div>
                  <div className="text-sm text-gray-400 mb-1">Largest Loss</div>
                  <div className="text-xl font-bold text-red-400 mb-1">
                    {formatCurrency(metrics.largestLoss.cashPnl)}
                    <span className="text-sm text-gray-500 ml-2">
                      ({formatPercent(metrics.largestLoss.percentPnl)})
                    </span>
                  </div>
                  <div className="text-sm text-gray-300 truncate max-w-[300px]">
                    {metrics.largestLoss.title}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
