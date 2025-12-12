import React from 'react';
import { RecurringItem } from '../types';
import { TrendingUp, ArrowRight } from 'lucide-react';

interface InvestListProps {
  items: RecurringItem[];
  onItemClick: (item: RecurringItem) => void;
}

const InvestList: React.FC<InvestListProps> = ({ items, onItemClick }) => {
  const totalInvest = items.reduce((sum, item) => sum + item.amount, 0);

  if (items.length === 0) return null;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <TrendingUp size={18} className="text-violet-400"/> Investments
        </h3>
        <span className="bg-violet-500/20 text-violet-300 text-xs px-2 py-1 rounded-md font-mono">
          Total: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalInvest)}
        </span>
      </div>
      
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div 
            key={idx} 
            onClick={() => onItemClick(item)}
            className="group flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700 hover:border-violet-500/50 cursor-pointer transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 font-bold text-xs">
                {item.date}
              </div>
              <div>
                <p className="font-medium text-slate-200 group-hover:text-violet-300 transition-colors">{item.name}</p>
                <p className="text-xs text-slate-500">SIP / Monthly</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-medium text-slate-300">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(item.amount)}
              </span>
              <ArrowRight size={14} className="text-slate-600 group-hover:text-violet-400 opacity-0 group-hover:opacity-100 transition-all" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InvestList;
