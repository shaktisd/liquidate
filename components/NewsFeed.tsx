import React from 'react';
import { NewsItem } from '../types';
import { Radio } from 'lucide-react';

export const NewsFeed: React.FC<{ news: NewsItem[] }> = ({ news }) => {
  return (
    <div className="h-full glass-panel flex flex-col p-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 border-b border-slate-800 pb-1">
        <Radio size={14} className="text-rose-500 animate-pulse" /> NET.WIRE FEED
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {news.length === 0 && <div className="text-xs text-slate-600 p-2">Waiting for signal...</div>}
        {news.map((item) => (
          <div key={item.id} className="p-2 bg-slate-900/80 border-l-2 border-slate-700 text-xs hover:border-cyan-500 transition-colors">
            <div className="flex justify-between items-center mb-1">
              <span className={`font-bold ${item.source === 'The Architect' ? 'text-purple-400' : item.source === 'Old Sam' ? 'text-amber-400' : 'text-slate-400'}`}>
                {item.source}
              </span>
              <span className="text-[10px] text-slate-600">{new Date(item.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-slate-300 leading-tight">"{item.headline}"</p>
          </div>
        ))}
      </div>
    </div>
  );
};
