export const INITIAL_BALANCE = 5000;
export const WINNING_BALANCE = 1000000;
export const MAX_STRESS = 100;
export const TICK_RATE_MS = 1000; // Updates per second simulation base
export const ORDER_BOOK_DEPTH = 15;

export enum MarketParticipant {
  WHALE = 'WHALE',
  SHARK = 'SHARK',
  RETAIL = 'RETAIL',
}

export const STRESS_PENALTY_THRESHOLD = 80;

// Visual constants
export const COLOR_BID = '#10b981'; // emerald-500
export const COLOR_ASK = '#ef4444'; // red-500
export const COLOR_WHALE = '#3b82f6'; // blue-500 (Icebergs)
