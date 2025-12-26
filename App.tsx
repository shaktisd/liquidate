import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MarketChart } from './components/MarketChart';
import { OrderBook } from './components/OrderBook';
import { Dashboard } from './components/Dashboard';
import { TradeControls } from './components/TradeControls';
import { NewsFeed } from './components/NewsFeed';
import { DebugPanel } from './components/DebugPanel';
import { GameState, MarketState, Order, Position, NewsItem, Candle } from './types';
import { INITIAL_BALANCE, WINNING_BALANCE, ORDER_BOOK_DEPTH, MarketParticipant, STRESS_PENALTY_THRESHOLD } from './constants';
import { generateMarketCommentary } from './services/geminiService';
import { Code, EyeOff } from 'lucide-react';

const App: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>({
    balance: INITIAL_BALANCE,
    equity: INITIAL_BALANCE,
    stress: 0,
    tier: 1,
    day: 1,
    isPaused: false,
    gameOver: false,
    gameWon: false
  });

  const [debugMode, setDebugMode] = useState(false);

  const [market, setMarket] = useState<MarketState>({
    symbol: 'XYZ',
    currentPrice: 100.00,
    bids: [],
    asks: [],
    history: [],
    lastTickTime: Date.now(),
    trend: 'CHOP'
  });

  const [position, setPosition] = useState<Position | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [lastNewsTime, setLastNewsTime] = useState(0);

  // Refs for simulation loop to avoid dependency staleness
  const marketRef = useRef(market);
  const positionRef = useRef(position);
  const gameStateRef = useRef(gameState);

  // Sync refs
  useEffect(() => { marketRef.current = market; }, [market]);
  useEffect(() => { positionRef.current = position; }, [position]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  // --- SIMULATION ENGINE ---

  const generateOrderBook = (price: number): { bids: Order[], asks: Order[] } => {
    const bids: Order[] = [];
    const asks: Order[] = [];
    
    // Volatility factor based on day/tier
    const spread = 0.02 + (Math.random() * 0.05);

    for (let i = 1; i <= ORDER_BOOK_DEPTH; i++) {
      // Randomize sizes
      const isWhale = Math.random() < 0.05; // 5% chance of whale wall
      const isShark = Math.random() < 0.2; 
      
      const baseSize = Math.floor(Math.random() * 500) + 100;
      const size = isWhale ? baseSize * 50 : baseSize;
      
      const bidPrice = price - (i * spread) - (Math.random() * 0.05);
      const askPrice = price + (i * spread) + (Math.random() * 0.05);

      bids.push({
        price: bidPrice,
        size: size,
        type: 'BID',
        owner: isWhale ? 'WHALE' : (isShark ? 'SHARK' : 'RETAIL')
      });

      asks.push({
        price: askPrice,
        size: size,
        type: 'ASK',
        owner: isWhale ? 'WHALE' : (isShark ? 'SHARK' : 'RETAIL')
      });
    }

    return { bids, asks };
  };

  const simulateTick = useCallback(async () => {
    if (gameStateRef.current.isPaused || gameStateRef.current.gameOver) return;

    const currentMarket = marketRef.current;
    
    // Random Walk Logic with "Attractor"
    const volatility = 0.15;
    const noise = (Math.random() - 0.5) * volatility;
    let newPrice = currentMarket.currentPrice + noise;

    // Whale Manipulation (Liquidate sweeps)
    // Occasional sharp drop if trend is up, or spike if down
    if (Math.random() < 0.02) {
        newPrice += (Math.random() - 0.5) * 2.0; // Massive spike
    }

    // Update Candles
    const lastCandle = currentMarket.history[currentMarket.history.length - 1];
    let newHistory = [...currentMarket.history];
    const now = new Date();
    const timeString = now.toLocaleTimeString();

    if (!lastCandle || (now.getTime() % 5000 < 1000)) { // New candle every 5 ticks approx
       newHistory.push({
           time: timeString,
           open: newPrice,
           high: newPrice,
           low: newPrice,
           close: newPrice,
           volume: 0
       });
       if (newHistory.length > 50) newHistory.shift();
    } else {
        // Update current candle
        const updatedCandle = {
            ...lastCandle,
            high: Math.max(lastCandle.high, newPrice),
            low: Math.min(lastCandle.low, newPrice),
            close: newPrice
        };
        newHistory[newHistory.length - 1] = updatedCandle;
    }

    // Determine Trend (Simple Moving Average Logic)
    let newTrend: 'BULL' | 'BEAR' | 'CHOP' = 'CHOP';
    if (newHistory.length >= 10) {
      const closes = newHistory.slice(-10).map(c => c.close);
      const avg = closes.reduce((a, b) => a + b, 0) / closes.length;
      if (newPrice > avg + 0.5) newTrend = 'BULL';
      else if (newPrice < avg - 0.5) newTrend = 'BEAR';
    }

    // Generate new Order Book based on price
    const { bids, asks } = generateOrderBook(newPrice);

    // Update Market State
    setMarket(prev => ({
        ...prev,
        currentPrice: newPrice,
        bids,
        asks,
        history: newHistory,
        lastTickTime: Date.now(),
        trend: newTrend
    }));

    // Stress mechanics
    if (positionRef.current) {
        const pnl = (newPrice - positionRef.current.entryPrice) * positionRef.current.size;
        // Stress increases if losing money rapidly
        if (pnl < -100) {
            setGameState(prev => ({ ...prev, stress: Math.min(100, prev.stress + 0.5) }));
        } else if (pnl > 50) {
            setGameState(prev => ({ ...prev, stress: Math.max(0, prev.stress - 0.2) }));
        }
    } else {
        // Stress decays when flat
        setGameState(prev => ({ ...prev, stress: Math.max(0, prev.stress - 0.1) }));
    }

    // Check Win/Loss
    const currentEquity = gameStateRef.current.balance + (positionRef.current ? (newPrice - positionRef.current.entryPrice) * positionRef.current.size : 0);
    if (currentEquity <= 0) {
        setGameState(prev => ({ ...prev, gameOver: true, isPaused: true }));
    }
    if (currentEquity >= WINNING_BALANCE) {
        setGameState(prev => ({ ...prev, gameWon: true, isPaused: true }));
    }

    // AI Commentary Trigger (Every 15 seconds)
    if (Date.now() - lastNewsTime > 15000) {
        setLastNewsTime(Date.now());
        const newItem = await generateMarketCommentary(newPrice, newTrend, gameStateRef.current.stress);
        if (newItem) {
            setNews(prev => [newItem, ...prev].slice(0, 20));
        }
    }

  }, [lastNewsTime]);

  // Main Loop
  useEffect(() => {
    const interval = setInterval(simulateTick, 800);
    return () => clearInterval(interval);
  }, [simulateTick]);


  // --- PLAYER ACTIONS ---

  const executeTrade = (size: number, type: 'BUY' | 'SELL') => {
    const price = market.currentPrice;
    
    // Simple execution logic
    const newPos: Position = {
        entryPrice: price,
        size: type === 'BUY' ? size : -size,
        pnl: 0
    };
    
    setPosition(newPos);
    
    // Initial spread cost stress bump
    setGameState(prev => ({...prev, stress: prev.stress + 5}));
  };

  const closePosition = () => {
    if (!position) return;
    const price = market.currentPrice;
    const pnl = (price - position.entryPrice) * position.size;
    
    setGameState(prev => ({
        ...prev,
        balance: prev.balance + pnl,
        stress: pnl < 0 ? prev.stress + 10 : Math.max(0, prev.stress - 10) // Pain of loss vs Relief of win
    }));
    setPosition(null);
  };

  // --- VISUAL EFFECTS ---
  const isBlurry = gameState.stress > STRESS_PENALTY_THRESHOLD;

  return (
    <div className={`relative w-full h-screen bg-slate-950 p-4 flex flex-col gap-4 transition-all duration-1000 ${isBlurry ? 'blur-[2px]' : ''}`}>
      
      {/* Header */}
      <header className="flex justify-between items-center px-4 py-2 border-b border-cyan-900/30">
        <h1 className="text-xl font-bold tracking-widest text-cyan-500 uppercase flex items-center gap-2">
          <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
          Liquidate: Deep Water
        </h1>
        <div className="flex items-center gap-4">
           <button 
             onClick={() => setDebugMode(!debugMode)}
             className={`text-xs font-mono flex items-center gap-2 px-3 py-1 border rounded transition-colors ${debugMode ? 'bg-lime-900/50 text-lime-400 border-lime-500' : 'bg-transparent text-slate-600 border-slate-700 hover:text-slate-400'}`}
           >
              {debugMode ? <Code size={12}/> : <EyeOff size={12}/>} 
              {debugMode ? 'DEBUG_ACTIVE' : 'DEBUG_OFF'}
           </button>
           <div className="text-xs text-slate-500 font-mono">
             SESSION ID: {Math.random().toString(36).substring(7).toUpperCase()}
           </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        
        {/* Left Column: Chart & News (Width 8) */}
        <div className="col-span-8 flex flex-col gap-4 min-h-0">
           {/* Chart (Top 50%) */}
           <div className="h-1/2 min-h-0">
              <MarketChart data={market.history} currentPrice={market.currentPrice} />
           </div>
           
           {/* Order Book Visualization (Bottom 50%) - The "Game" */}
           <div className="h-1/2 min-h-0">
              <OrderBook 
                bids={market.bids} 
                asks={market.asks} 
                currentPrice={market.currentPrice} 
                onPriceSelect={(p) => console.log(p)} 
              />
           </div>
        </div>

        {/* Right Column: Controls & Stats (Width 4) */}
        <div className="col-span-4 flex flex-col gap-4 min-h-0">
            <Dashboard gameState={gameState} position={position} currentPrice={market.currentPrice} />
            
            <div className="flex-1 min-h-0">
                <NewsFeed news={news} />
            </div>

            <div className={`mt-auto transition-all ${gameState.stress > 80 ? 'stress-active border-2 border-rose-500 rounded-lg' : ''}`}>
                <TradeControls 
                  onBuy={(s) => executeTrade(s, 'BUY')}
                  onSell={(s) => executeTrade(s, 'SELL')}
                  onClose={closePosition}
                  hasPosition={!!position}
                  maxSize={Math.floor(gameState.balance / 10)} // Leverage logic simplified
                />
            </div>
        </div>
      </main>

      {/* Debug Overlay */}
      {debugMode && (
          <DebugPanel market={market} gameState={gameState} onToggle={() => setDebugMode(false)} />
      )}

      {/* Overlays */}
      {gameState.gameOver && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center text-rose-500 font-mono">
            <h1 className="text-6xl font-bold mb-4">LIQUIDATED</h1>
            <p className="text-xl text-white mb-8">The Architect claimed your liquidity.</p>
            <button onClick={() => window.location.reload()} className="px-8 py-4 border border-rose-500 hover:bg-rose-900 text-white uppercase tracking-widest">
                Reboot System
            </button>
        </div>
      )}
      
      {gameState.gameWon && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center text-emerald-500 font-mono">
            <h1 className="text-6xl font-bold mb-4">INSTITUTIONAL STATUS</h1>
            <p className="text-xl text-white mb-8">You are now a Whale.</p>
            <button onClick={() => window.location.reload()} className="px-8 py-4 border border-emerald-500 hover:bg-emerald-900 text-white uppercase tracking-widest">
                New Cycle
            </button>
        </div>
      )}
    </div>
  );
};

export default App;
