'use client';

import { useState } from 'react';
import { TraderData } from '@/lib/types';
import { calculateMetrics } from '@/lib/analytics';
import { Button, Input, LoadingSpinner, EmptyState, ErrorAlert } from '@/components/ui';
import { ProfileCard } from '@/components/ProfileCard';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { StrategyAnalysis } from '@/components/StrategyAnalysis';
import { PositionsTable } from '@/components/PositionsTable';
import { TradesTable } from '@/components/TradesTable';
import { ActivityFeed } from '@/components/ActivityFeed';

const SAMPLE_WALLETS = [
  { name: 'Theo4', address: '0x56687bf447db6ffa42ffe2204a05edaa20f55839' },
  { name: 'Fredi9999', address: '0x6af75d4e4aaf700450efbac3708cce1665810ff1' },
  { name: 'SilverRhino', address: '0x1b0669a45c82d90de4cbd45a289e0a1b0a545c0e' },
];

export default function Home() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [traderData, setTraderData] = useState<TraderData | null>(null);

  const fetchTraderData = async (addressOrName: string) => {
    setLoading(true);
    setError(null);
    setTraderData(null);

    try {
      const response = await fetch(`/api/trader?user=${encodeURIComponent(addressOrName)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: TraderData = await response.json();

      if (!data.success) {
        throw new Error(data.errors?.leaderboard || 'Failed to fetch trader data');
      }

      // Check if we got any useful data
      if (!data.profile && data.positions.length === 0 && data.trades.length === 0) {
        setError('No data found for this trader. They may not exist or have no trading history.');
        return;
      }

      setTraderData(data);
    } catch (err) {
      console.error('Error fetching trader data:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      fetchTraderData(input.trim());
    }
  };

  const metrics = traderData
    ? calculateMetrics(traderData.profile, traderData.positions, traderData.trades, traderData.activity)
    : null;

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center text-2xl shadow-lg shadow-primary/20">
            📊
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
              Polymarket Trader Analyzer
            </h1>
            <p className="text-gray-500 text-sm">
              Uncover trading patterns, strategies & edge
            </p>
          </div>
        </header>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-4 flex-wrap">
            <Input
              value={input}
              onChange={setInput}
              placeholder="Enter wallet address (0x...) or username"
            />
            <Button type="submit" disabled={loading} size="md">
              {loading ? '⏳ Analyzing...' : '🔍 Analyze Trader'}
            </Button>
          </div>
        </form>

        {/* Sample Wallets */}
        <div className="mb-8 p-4 bg-white/[0.02] rounded-xl border border-white/[0.05]">
          <p className="text-gray-500 text-sm mb-3">Try these top traders:</p>
          <div className="flex gap-3 flex-wrap">
            {SAMPLE_WALLETS.map((wallet) => (
              <Button
                key={wallet.address}
                variant="secondary"
                size="sm"
                disabled={loading}
                onClick={() => {
                  setInput(wallet.address);
                  fetchTraderData(wallet.address);
                }}
              >
                {wallet.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-12">
            <LoadingSpinner />
            <div className="text-center mt-4">
              <div className="text-primary text-lg font-semibold">Analyzing trader profile...</div>
              <div className="text-gray-500 text-sm">Fetching positions, trades, and activity</div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && <ErrorAlert message={error} />}

        {/* Results */}
        {traderData && !loading && (
          <div className="space-y-6 animate-fade-in">
            {/* Profile Card */}
            <ProfileCard profile={traderData.profile} walletAddress={traderData.walletAddress} />

            {/* Analytics Dashboard */}
            {metrics && <AnalyticsDashboard metrics={metrics} />}

            {/* Strategy Analysis - AI Insights */}
            <StrategyAnalysis 
              profile={traderData.profile}
              positions={traderData.positions}
              trades={traderData.trades}
              activity={traderData.activity}
            />

            {/* Positions Table */}
            <PositionsTable positions={traderData.positions} />

            {/* Trades Table */}
            <TradesTable trades={traderData.trades} />

            {/* Activity Feed */}
            <ActivityFeed activity={traderData.activity} />

            {/* Debug Info */}
            <details className="bg-white/[0.02] rounded-xl border border-white/[0.05] p-4">
              <summary className="cursor-pointer text-gray-500 text-sm hover:text-gray-400">
                🔧 View Raw API Response
              </summary>
              <pre className="mt-4 p-4 bg-black rounded-lg overflow-auto text-xs text-gray-500 max-h-96">
                {JSON.stringify(traderData, null, 2)}
              </pre>
            </details>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && !traderData && (
          <EmptyState
            icon="🔍"
            title="Enter a wallet address or username to analyze"
            description="Discover trading patterns, strategies, and potential edge"
          />
        )}

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-white/[0.05] text-center text-gray-600 text-sm">
          <p>
            Data sourced from{' '}
            <a
              href="https://polymarket.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary-light"
            >
              Polymarket
            </a>
            {' '}API
          </p>
        </footer>
      </div>
    </main>
  );
}
