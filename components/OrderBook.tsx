import React from 'react';
import { Order } from '../types';
import { ShieldAlert, Fish, Anchor } from 'lucide-react';

interface OrderBookProps {
  bids: Order[];
  asks: Order[];
  currentPrice: number;
  onPriceSelect: (price: number) => void;
}

const OrderRow: React.FC<{ order: Order; type: 'BID' | 'ASK'; maxVol: number; onClick: () => void }> = ({ order, type, maxVol, onClick }) => {
  const isWhale = order.size > 5000;
  const isShark = order.owner === 'SHARK';
  
  // Calculate bar width percentage
  const widthPct = Math.min((order.size / maxVol) * 100, 100);

  return (
    <div 
      onClick={onClick}
      className={`relative flex justify-between items-center text-xs py-0.5 px-2 cursor-pointer hover:bg-slate-800 select-none group border-b border-slate-900 ${
        type === 'ASK' ? 'text-rose-400' : 'text-emerald-400'
      }`}
    >
      {/* Background Volume Bar */}
      <div 
        className={`absolute top-0 ${type === 'ASK' ? 'left-0' : 'right-0'} h-full opacity-20 transition-all duration-300`}
        style={{ 
          width: `${widthPct}%`, 
          backgroundColor: isWhale ? '#3b82f6' : (type === 'ASK' ? '#ef4444' : '#10b981') 
        }}
      />

      {/* Left Side (Price/Size based on type) */}
      <div className="z-10 w-1/3 font-mono font-bold flex items-center gap-1">
        {type === 'ASK' ? (
           <>
            <span>{order.price.toFixed(2)}</span>
            {isWhale && <Anchor size={10} className="text-blue-400 animate-pulse" />}
            {isShark && <Fish size={10} className="text-yellow-600" />}
           </>
        ) : (
          <span>{order.size.toLocaleString()}</span>
        )}
      </div>

      {/* Middle Spacer */}
      <div className="z-10 w-1/3 text-center text-slate-600 group-hover:text-slate-400">
        {isWhale ? 'WHALE' : ''}
      </div>

      {/* Right Side */}
      <div className="z-10 w-1/3 font-mono font-bold text-right flex items-center justify-end gap-1">
        {type === 'BID' ? (
           <>
             {isWhale && <Anchor size={10} className="text-blue-400 animate-pulse" />}
             {isShark && <Fish size={10} className="text-yellow-600" />}
             <span>{order.price.toFixed(2)}</span>
           </>
        ) : (
          <span>{order.size.toLocaleString()}</span>
        )}
      </div>
    </div>
  );
};

export const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, currentPrice, onPriceSelect }) => {
  // Find max volume for visualization scaling
  const maxVol = Math.max(
    ...bids.map(o => o.size),
    ...asks.map(o => o.size),
    1000 // Floor
  );

  const hasData = bids.length > 0 && asks.length > 0;
  const spread = hasData ? (asks[0].price - bids[0].price).toFixed(2) : '0.00';

  return (
    <div className="h-full flex flex-col glass-panel overflow-hidden">
      <div className="p-2 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2">
          <ShieldAlert size={14} /> ORDER BOOK (L2)
        </h3>
        <span className="text-xs text-slate-500">DEPTH: DEEP</span>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        {/* Asks (Sells) - Render bottom up effectively in standard order book view (highest price top) */}
        <div className="flex-1 overflow-y-auto flex flex-col-reverse justify-end scroll-smooth">
          {asks.slice(0, 15).reverse().map((order, i) => (
            <OrderRow 
              key={`ask-${i}`} 
              order={order} 
              type="ASK" 
              maxVol={maxVol} 
              onClick={() => onPriceSelect(order.price)}
            />
          ))}
        </div>

        {/* Spread / Current Price Indicator */}
        <div className="py-2 bg-slate-900 border-y border-slate-700 text-center">
          <span className="text-2xl font-bold text-white tracking-widest">
            {currentPrice.toFixed(2)}
          </span>
          <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] mt-1">
            Spread: {spread}
          </div>
        </div>

        {/* Bids (Buys) */}
        <div className="flex-1 overflow-y-auto">
          {bids.slice(0, 15).map((order, i) => (
            <OrderRow 
              key={`bid-${i}`} 
              order={order} 
              type="BID" 
              maxVol={maxVol} 
              onClick={() => onPriceSelect(order.price)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};