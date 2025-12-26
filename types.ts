export interface Order {
  price: number;
  size: number;
  type: 'BID' | 'ASK';
  owner: 'RETAIL' | 'SHARK' | 'WHALE' | 'ORCA' | 'PLAYER';
}

export interface Position {
  entryPrice: number;
  size: number; // Positive for Long, Negative for Short
  pnl: number;
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface GameState {
  balance: number;
  equity: number;
  stress: number; // 0 to 100
  tier: 1 | 2 | 3 | 4;
  day: number;
  isPaused: boolean;
  gameOver: boolean;
  gameWon: boolean;
}

export interface MarketState {
  symbol: string;
  currentPrice: number;
  bids: Order[];
  asks: Order[];
  history: Candle[];
  lastTickTime: number;
  trend: 'BULL' | 'BEAR' | 'CHOP';
}

export interface NewsItem {
  id: string;
  headline: string;
  source: 'The Architect' | 'Old Sam' | 'News Wire';
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  timestamp: number;
}