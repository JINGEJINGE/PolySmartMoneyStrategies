'use client';

import { Position } from '@/lib/types';
import { formatCurrency, formatPercent } from '@/lib/analytics';
import { Section, Badge } from './ui';

interface PositionsTableProps {
  positions: Position[];
  maxDisplay?: number;
}

export function PositionsTable({ positions, maxDisplay = 15 }: PositionsTableProps) {
  if (!positions || positions.length === 0) {
    return null;
  }

  const displayPositions = positions.slice(0, maxDisplay);
  const remaining = positions.length - maxDisplay;

  // Sort by absolute PnL for most impactful positions
  const sortedPositions = [...displayPositions].sort(
    (a, b) => Math.abs(b.cashPnl || 0) - Math.abs(a.cashPnl || 0)
  );

  return (
    <Section title="Current Open Positions" icon="📈" badge={positions.length}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Market</th>
              <th>Position</th>
              <th className="text-right">Size</th>
              <th className="text-right">Avg Price</th>
              <th className="text-right">Current</th>
              <th className="text-right">PnL</th>
            </tr>
          </thead>
          <tbody>
            {sortedPositions.map((pos, i) => (
              <tr key={`${pos.conditionId}-${i}`} className="hover:bg-white/[0.02] transition-colors">
                <td>
                  <div className="max-w-[300px]">
                    <a
                      href={`https://polymarket.com/event/${pos.eventSlug || pos.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-primary transition-colors text-sm block truncate"
                      title={pos.title}
                    >
                      {pos.title || 'Unknown Market'}
                    </a>
                  </div>
                </td>
                <td>
                  <Badge variant={pos.outcome === 'Yes' ? 'success' : 'danger'}>
                    {pos.outcome}
                  </Badge>
                </td>
                <td className="text-right font-mono">
                  {pos.size?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || 0}
                </td>
                <td className="text-right font-mono">
                  {pos.avgPrice ? `${(pos.avgPrice * 100).toFixed(1)}¢` : 'N/A'}
                </td>
                <td className="text-right font-mono">
                  {pos.curPrice ? `${(pos.curPrice * 100).toFixed(1)}¢` : 'N/A'}
                </td>
                <td className="text-right">
                  <span className={`font-semibold ${(pos.cashPnl || 0) >= 0 ? 'text-primary' : 'text-red-400'}`}>
                    {formatCurrency(pos.cashPnl)}
                  </span>
                  {pos.percentPnl !== undefined && (
                    <span className="text-gray-500 text-xs ml-2">
                      ({formatPercent(pos.percentPnl)})
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {remaining > 0 && (
          <div className="text-center text-gray-500 text-sm py-4">
            + {remaining} more positions
          </div>
        )}
      </div>
    </Section>
  );
}
