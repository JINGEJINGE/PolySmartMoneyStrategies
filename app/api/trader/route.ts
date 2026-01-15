import { NextRequest, NextResponse } from 'next/server';

const DATA_API = 'https://data-api.polymarket.com';
const GAMMA_API = 'https://gamma-api.polymarket.com';

// Types for Polymarket API responses
interface LeaderboardEntry {
  rank: string;
  proxyWallet: string;
  userName?: string;
  vol: number;
  pnl: number;
  profileImage?: string;
  xUsername?: string;
  verifiedBadge?: boolean;
}

interface Position {
  asset: string;
  conditionId: string;
  size: number;
  avgPrice: number;
  initialValue: number;
  currentValue: number;
  cashPnl: number;
  percentPnl: number;
  curPrice: number;
  title: string;
  slug: string;
  outcome: string;
  outcomeIndex: number;
  icon?: string;
  eventSlug?: string;
  redeemable?: boolean;
}

interface Trade {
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
}

interface Activity {
  type?: string;
  side?: 'BUY' | 'SELL';
  size?: number;
  price?: number;
  timestamp: number;
  title?: string;
  slug?: string;
  outcome?: string;
}

async function fetchWithTimeout(url: string, timeout = 10000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

async function fetchJSON<T>(url: string): Promise<{ data: T | null; error: string | null }> {
  try {
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      return { data: null, error: `HTTP ${response.status}: ${response.statusText}` };
    }
    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const addressOrName = searchParams.get('user');

  if (!addressOrName) {
    return NextResponse.json({ error: 'Missing user parameter' }, { status: 400 });
  }

  const isAddress = addressOrName.startsWith('0x');
  let walletAddress = addressOrName;

  try {
    // Step 1: Get leaderboard info (and resolve username to address if needed)
    const leaderboardParam = isAddress ? `user=${addressOrName}` : `userName=${addressOrName}`;
    const leaderboardResult = await fetchJSON<LeaderboardEntry[]>(
      `${DATA_API}/leaderboard?${leaderboardParam}&timePeriod=ALL`
    );

    let profile: LeaderboardEntry | null = null;
    
    if (leaderboardResult.data && leaderboardResult.data.length > 0) {
      profile = leaderboardResult.data[0];
      if (!isAddress) {
        walletAddress = profile.proxyWallet;
      }
    }

    // Step 2: Fetch all trader data in parallel
    const [positionsResult, tradesResult, activityResult] = await Promise.all([
      fetchJSON<Position[]>(`${DATA_API}/positions?user=${walletAddress}`),
      fetchJSON<Trade[]>(`${DATA_API}/trades?user=${walletAddress}&limit=100`),
      fetchJSON<Activity[]>(`${DATA_API}/activity?user=${walletAddress}&limit=100`),
    ]);

    // Step 3: Try to get gamma profile for additional info
    const gammaResult = await fetchJSON<any>(`${GAMMA_API}/profiles/${walletAddress}`);

    // Compile response
    const response = {
      success: true,
      walletAddress,
      profile: profile || gammaResult.data || null,
      positions: positionsResult.data || [],
      trades: tradesResult.data || [],
      activity: activityResult.data || [],
      errors: {
        leaderboard: leaderboardResult.error,
        positions: positionsResult.error,
        trades: tradesResult.error,
        activity: activityResult.error,
        gamma: gammaResult.error,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
