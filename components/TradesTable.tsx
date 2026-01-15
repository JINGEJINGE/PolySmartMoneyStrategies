'use client';

import { Trade } from '@/lib/types';
import { formatDate, formatTimeAgo } from '@/lib/analytics';
import { Section, Badge } from './ui';

interface TradesTableProps {
  trades: Trade[];
  maxDisplay?: number;
}

export function TradesTable({ trades, maxDisplay = 20 }: TradesTableProps) {
  if (!trades || trades.length === 0) {
    return null;
  }

  const displayTrades = trades.slice(0, maxDisplay);
  const remaining = trades.length - maxDisplay;

  return (
    <Section title="Recent Trades" icon="🔄" badge={trades.length}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Time</th>
              <th>Market</th>
              <th>Side</th>
              <th>Outcome</th>
              <th className="text-right">Size</th>
              <th className="text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            {displayTrades.map((trade, i) => (
              <tr key={`${trade.transactionHash}-${i}`} className="hover:bg-white/[0.02] transition-colors">
                <td className="text-gray-400">
                  <span title={formatDate(trade.timestamp)}>
                    {formatTimeAgo(trade.timestamp)}
                  </span>
                </td>
                <td>
                  <div className="max-w-[250px]">
                    <a
                      href={`https://polymarket.com/event/${trade.eventSlug || trade.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-primary transition-colors text-sm block truncate"
                      title={trade.title}
                    >
                      {trade.title || 'Unknown'}
                    </a>
                  </div>
                </td>
                <td>
                  <Badge variant={trade.side === 'BUY' ? 'success' : 'warning'}>
                    {trade.side}
                  </Badge>
                </td>
                <td>
                  <span className={trade.outcome === 'Yes' ? 'text-primary' : 'text-red-400'}>
                    {trade.outcome || 'N/A'}
                  </span>
                </td>
                <td className="text-right font-mono">
                  {trade.size?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || 'N/A'}
                </td>
                <td className="text-right font-mono">
                  {trade.price ? `${(trade.price * 100).toFixed(1)}¢` : 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {remaining > 0 && (
          <div className="text-center text-gray-500 text-sm py-4">
            + {remaining} more trades
          </div>
        )}
      </div>
    </Section>
  );
}
