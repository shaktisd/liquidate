import React from 'react';
import { GameState, Position } from '../types';
import { TrendingUp, TrendingDown, Activity, DollarSign, BrainCircuit } from 'lucide-react';

interface DashboardProps {
  gameState: GameState;
  position: Position | null;
  currentPrice: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ gameState, position, currentPrice }) => {
  const openPnl = position ? (currentPrice - position.entryPrice) * position.size : 0;
  const isProfit = openPnl >= 0;
  
  // Stress Visual
  const stressColor = gameState.stress > 80 ? 'bg-rose-600' : gameState.stress > 50 ? 'bg-yellow-500' : 'bg-cyan-500';

  return (
    <div className="glass-panel p-4 flex flex-col gap-4">
      {/* Header Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-500 uppercase">Account Equity</label>
          <div className="text-2xl font-mono text-white flex items-center">
            <DollarSign size={20} className="text-slate-400" />
            {(gameState.balance + openPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        
        <div>
           <label className="text-xs text-slate-500 uppercase flex items-center gap-1">
            <BrainCircuit size={12} /> Stress Level
           </label>
           <div className="w-full bg-slate-800 h-4 mt-2 rounded-full overflow-hidden border border-slate-700">
             <div 
               className={`h-full transition-all duration-500 ${stressColor} ${gameState.stress > 80 ? 'animate-pulse' : ''}`}
               style={{ width: `${gameState.stress}%` }}
             />
           </div>
           <div className="text-right text-xs mt-1 text-slate-400">{Math.floor(gameState.stress)}%</div>
        </div>
      </div>

      {/* Active Position Card */}
      <div className={`border-l-4 p-3 bg-slate-900/50 transition-colors ${position ? (isProfit ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-700'}`}>
        <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Active Position</label>
        {position ? (
          <div className="flex justify-between items-end">
             <div>
               <div className="text-lg font-bold text-white">
                 {Math.abs(position.size)} SHARES
               </div>
               <div className="text-xs text-slate-500">@ {position.entryPrice.toFixed(2)}</div>
             </div>
             <div className={`text-xl font-mono font-bold ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
               {openPnl > 0 ? '+' : ''}{openPnl.toFixed(2)}
             </div>
          </div>
        ) : (
          <div className="text-sm text-slate-600 italic py-2">FLAT (No Position)</div>
        )}
      </div>

      {/* Tier Badge */}
      <div className="mt-auto pt-4 border-t border-slate-800 flex justify-between items-center">
        <span className="text-xs text-slate-500">CLEARANCE LEVEL</span>
        <span className={`text-xs font-bold px-2 py-1 rounded bg-slate-800 ${gameState.tier >= 3 ? 'text-purple-400' : 'text-cyan-400'}`}>
          TIER {gameState.tier}
        </span>
      </div>
    </div>
  );
};
