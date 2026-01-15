'use client';

import { LeaderboardEntry } from '@/lib/types';
import { formatCurrency, truncateAddress } from '@/lib/analytics';
import { Card, Badge } from './ui';

interface ProfileCardProps {
  profile: LeaderboardEntry | null;
  walletAddress: string;
}

export function ProfileCard({ profile, walletAddress }: ProfileCardProps) {
  const displayName = profile?.userName || profile?.name || profile?.pseudonym || 'Anonymous';
  
  return (
    <Card>
      <div className="flex items-center gap-6 flex-wrap">
        {/* Avatar */}
        <div className="relative">
          {profile?.profileImage ? (
            <img
              src={profile.profileImage}
              alt={displayName}
              className="w-20 h-20 rounded-full border-[3px] border-primary object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-3xl">
              👤
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-3 flex-wrap mb-1">
            <h2 className="text-2xl font-bold text-white">{displayName}</h2>
            {profile?.verifiedBadge && (
              <Badge variant="success" size="md">✓ VERIFIED</Badge>
            )}
            {profile?.rank && (
              <Badge variant="warning" size="md">RANK #{profile.rank}</Badge>
            )}
          </div>
          
          <div className="text-gray-500 text-xs font-mono mb-2">
            {walletAddress}
          </div>
          
          <div className="flex items-center gap-4">
            {profile?.xUsername && (
              <a
                href={`https://x.com/${profile.xUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-primary transition-colors text-sm"
              >
                @{profile.xUsername}
              </a>
            )}
            <a
              href={`https://polymarket.com/profile/${walletAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary-light transition-colors text-sm"
            >
              View on Polymarket →
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8 flex-wrap">
          {profile?.pnl !== undefined && (
            <div className="text-center">
              <div className={`text-3xl font-bold ${profile.pnl >= 0 ? 'text-primary' : 'text-red-400'}`}>
                {formatCurrency(profile.pnl)}
              </div>
              <div className="text-gray-500 text-xs uppercase tracking-wide">Total PnL</div>
            </div>
          )}
          {profile?.vol !== undefined && (
            <div className="text-center">
              <div className="text-3xl font-bold text-white">
                {formatCurrency(profile.vol)}
              </div>
              <div className="text-gray-500 text-xs uppercase tracking-wide">Volume</div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
