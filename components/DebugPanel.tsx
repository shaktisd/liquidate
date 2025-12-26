import React from 'react';
import { MarketState, GameState } from '../types';
import { Terminal, Cpu, AlertTriangle, Eye, Activity } from 'lucide-react';

interface DebugPanelProps {
  market: MarketState;
  gameState: GameState;
  onToggle: () => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({ market, gameState, onToggle }) => {
  // --- INTERNAL ANALYSIS LOGIC ---

  // 1. Analyze Order Flow
  const whaleBids = market.bids.filter(o => o.owner === 'WHALE');
  const whaleAsks = market.asks.filter(o => o.owner === 'WHALE');
  const whaleBidVol = whaleBids.reduce((acc, o) => acc + o.size, 0);
  const whaleAskVol = whaleAsks.reduce((acc, o) => acc + o.size, 0);
  
  const sharkCount = market.bids.filter(o => o.owner === 'SHARK').length + market.asks.filter(o => o.owner === 'SHARK').length;
  
  // 2. Calculate Imbalance
  const imbalance = whaleBidVol - whaleAskVol;
  const isOversold = market.history.length > 5 && market.currentPrice < market.history[market.history.length - 5].low;
  
  // 3. Formulate Strategy (The "Oracle")
  let strategy = "WAIT";
  let reasoning = "Market noise is high. No clear signal.";
  let sentimentColor = "text-slate-400";
  let confidence = 50;

  if (Math.abs(imbalance) > 5000) {
    confidence = 85;
    if (imbalance > 0) {
      strategy = "LONG (BUY)";
      reasoning = "Whale Buy Wall detected below. Institutional accumulation.";
      sentimentColor = "text-emerald-400";
    } else {
      strategy = "SHORT (SELL)";
      reasoning = "Whale Sell Wall detected above. Distribution phase.";
      sentimentColor = "text-rose-400";
    }
  } else if (isOversold && whaleBids.length > 0) {
    strategy = "SCALP LONG";
    reasoning = "Liquidity Sweep detected + Whale support. Rebound likely.";
    confidence = 70;
    sentimentColor = "text-cyan-400";
  } else if (gameState.stress > 70) {
    strategy = "FORCE EXIT";
    reasoning = "Pilot cognitive load exceeded. Risk of tilt is critical.";
    sentimentColor = "text-rose-600";
    confidence = 100;
  }

  return (
    <div className="fixed bottom-4 left-4 z-[9999] w-96 bg-black/95 border border-lime-500/50 text-lime-500 font-mono text-xs shadow-2xl rounded overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-lime-900/20 border-b border-lime-900 p-2">
            <span className="flex items-center gap-2 font-bold tracking-wider">
                <Terminal size={14}/> OMNI_EYE // DEBUG_KERNEL
            </span>
            <button onClick={onToggle} className="hover:bg-lime-900/50 px-2 rounded">[HIDE]</button>
        </div>
        
        <div className="p-3 space-y-4">
            {/* Strategy Engine */}
            <div className="bg-lime-900/10 p-2 border border-lime-500/30 rounded relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 opacity-20"><Cpu size={40}/></div>
                <div className="flex items-center gap-2 mb-2 border-b border-lime-500/20 pb-1">
                    <AlertTriangle size={14} className={sentimentColor}/> 
                    <span className="font-bold">OPTIMAL ACTION</span>
                </div>
                <div className={`text-xl font-bold ${sentimentColor} mb-1 tracking-widest`}>{strategy}</div>
                <div className="text-lime-300/80 italic mb-2">"{reasoning}"</div>
                
                {/* Confidence Bar */}
                <div className="flex items-center gap-2 text-[10px]">
                    <span>CONFIDENCE:</span>
                    <div className="flex-1 h-1.5 bg-lime-900 rounded-full overflow-hidden">
                        <div className="h-full bg-lime-500 transition-all duration-300" style={{width: `${confidence}%`}} />
                    </div>
                    <span>{confidence}%</span>
                </div>
            </div>

            {/* Entity Tracker */}
            <div className="grid grid-cols-2 gap-2">
                <div className="border border-lime-900/50 p-2 rounded bg-black">
                    <div className="text-slate-500 mb-1 flex items-center gap-1 text-[10px]"><Eye size={10}/> WHALE ACTIVITY</div>
                    <div className="flex justify-between text-emerald-400">
                        <span>BIDS:</span>
                        <span className="font-bold">{whaleBids.length}</span>
                    </div>
                    <div className="flex justify-between text-rose-400">
                        <span>ASKS:</span>
                        <span className="font-bold">{whaleAsks.length}</span>
                    </div>
                </div>
                <div className="border border-lime-900/50 p-2 rounded bg-black">
                    <div className="text-slate-500 mb-1 flex items-center gap-1 text-[10px]"><Activity size={10}/> MARKET INTERNALS</div>
                    <div className="flex justify-between">
                        <span>TREND:</span>
                        <span className={market.trend === 'BULL' ? 'text-emerald-400' : market.trend === 'BEAR' ? 'text-rose-400' : 'text-yellow-400'}>{market.trend}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>SHARKS:</span>
                        <span>{sharkCount}</span>
                    </div>
                </div>
            </div>

            {/* Raw Data Dump */}
            <div className="text-[10px] text-lime-700/80 font-mono pt-2 border-t border-lime-900/30">
                Mem_Addr: 0x{market.lastTickTime.toString(16).toUpperCase()} <br/>
                Volatility_Index: {(Math.random() * 100).toFixed(2)} | Algo_Cycle: {gameState.day}
            </div>
        </div>
    </div>
  );
};
