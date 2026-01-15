'use client';

import { Activity } from '@/lib/types';
import { formatTimeAgo } from '@/lib/analytics';
import { Section, Badge } from './ui';

interface ActivityFeedProps {
  activity: Activity[];
  maxDisplay?: number;
}

const activityColors: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  BUY: { variant: 'success' },
  SELL: { variant: 'warning' },
  TRADE: { variant: 'success' },
  SPLIT: { variant: 'info' },
  MERGE: { variant: 'info' },
  REDEEM: { variant: 'warning' },
  REWARD: { variant: 'success' },
  CONVERSION: { variant: 'neutral' },
};

export function ActivityFeed({ activity, maxDisplay = 10 }: ActivityFeedProps) {
  if (!activity || activity.length === 0) {
    return null;
  }

  const displayActivity = activity.slice(0, maxDisplay);

  return (
    <Section title="Recent Activity" icon="📋" badge={activity.length}>
      <div className="space-y-2">
        {displayActivity.map((act, i) => {
          const actType = act.type || act.side || 'TRADE';
          const colorConfig = activityColors[actType] || activityColors.TRADE;

          return (
            <div
              key={`${act.transactionHash}-${i}`}
              className="flex items-center gap-4 p-3 bg-white/[0.02] rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              <Badge variant={colorConfig.variant} size="md">
                {actType}
              </Badge>
              
              <span className="text-gray-500 text-sm min-w-[80px]">
                {formatTimeAgo(act.timestamp)}
              </span>
              
              <span className="text-white flex-1 text-sm truncate">
                {act.title || act.slug || 'Unknown market'}
              </span>
              
              {act.size !== undefined && act.price !== undefined && (
                <span className="text-primary text-sm font-mono">
                  {act.size.toFixed(2)} @ {(act.price * 100).toFixed(1)}¢
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
