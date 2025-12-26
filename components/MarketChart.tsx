import React from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Candle } from '../types';

interface MarketChartProps {
  data: Candle[];
  currentPrice: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-700 p-2 text-xs font-mono shadow-xl">
        <p className="text-slate-400">{d.time}</p>
        <p className="text-emerald-400">O: {d.open.toFixed(2)}</p>
        <p className="text-emerald-400">H: {d.high.toFixed(2)}</p>
        <p className="text-rose-400">L: {d.low.toFixed(2)}</p>
        <p className="text-slate-200">C: {d.close.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

export const MarketChart: React.FC<MarketChartProps> = ({ data, currentPrice }) => {
  // Calculate domain for Y-axis to keep chart focused
  const minPrice = Math.min(...data.map(d => d.low)) * 0.999;
  const maxPrice = Math.max(...data.map(d => d.high)) * 1.001;

  return (
    <div className="w-full h-full p-2 glass-panel flex flex-col">
      <div className="flex justify-between items-center mb-1 px-2">
        <h3 className="text-xs uppercase tracking-widest text-slate-500 font-bold">XYZ Corp [M1]</h3>
        <span className="text-xs text-cyan-500 animate-pulse">LIVE FEED</span>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
              dataKey="time" 
              hide={true} 
            />
            <YAxis 
              domain={[minPrice, maxPrice]} 
              orientation="right" 
              tick={{fill: '#64748b', fontSize: 10}}
              tickFormatter={(val) => val.toFixed(2)}
              stroke="#334155"
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* We simulate candles with a high-low error bar (using error bars is tricky in simple impl, using Area/Line for now for stability in prototype) 
                Ideally, we'd build a custom SVG shape for candles, but for this constraint, a line chart representing Close is safer and cleaner. 
            */}
            <Line 
              type="monotone" 
              dataKey="close" 
              stroke="#06b6d4" 
              strokeWidth={2} 
              dot={false}
              isAnimationActive={false}
            />
            <ReferenceLine y={currentPrice} stroke="#e2e8f0" strokeDasharray="3 3" opacity={0.5} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
