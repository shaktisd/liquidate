import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface TradeControlsProps {
  onBuy: (size: number) => void;
  onSell: (size: number) => void;
  onClose: () => void;
  hasPosition: boolean;
  maxSize: number;
}

export const TradeControls: React.FC<TradeControlsProps> = ({ onBuy, onSell, onClose, hasPosition, maxSize }) => {
  const [size, setSize] = useState(100);

  const handleSizeChange = (delta: number) => {
    setSize(prev => Math.max(10, Math.min(maxSize, prev + delta)));
  };

  return (
    <div className="glass-panel p-4 flex flex-col gap-3">
      <div className="flex justify-between items-center mb-2">
        <label className="text-xs font-bold text-slate-400">ORDER SIZE</label>
        <div className="flex items-center gap-2 bg-slate-900 rounded px-2 py-1 border border-slate-700">
           <button onClick={() => handleSizeChange(-10)} className="hover:text-cyan-400"><ChevronDown size={16}/></button>
           <span className="font-mono text-white w-12 text-center">{size}</span>
           <button onClick={() => handleSizeChange(10)} className="hover:text-cyan-400"><ChevronUp size={16}/></button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => onBuy(size)}
          disabled={hasPosition}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold py-4 rounded border-b-4 border-emerald-800 active:border-b-0 active:translate-y-1 transition-all"
        >
          BUY MKT
        </button>
        <button 
          onClick={() => onSell(size)}
          disabled={hasPosition}
          className="bg-rose-600 hover:bg-rose-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold py-4 rounded border-b-4 border-rose-800 active:border-b-0 active:translate-y-1 transition-all"
        >
          SELL MKT
        </button>
      </div>

      {hasPosition && (
        <button 
          onClick={onClose}
          className="w-full mt-2 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded border border-slate-500 transition-colors uppercase tracking-wider flex items-center justify-center gap-2"
        >
          LIQUIDATE POSITION
        </button>
      )}
      
      <div className="mt-2 text-[10px] text-center text-slate-600">
        ALGO EXECUTION: {hasPosition ? 'LOCKED' : 'READY'}
      </div>
    </div>
  );
};
