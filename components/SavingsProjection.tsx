import React from 'react';
import { FinancialData } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface SavingsProjectionProps {
  data: FinancialData;
}

const SavingsProjection: React.FC<SavingsProjectionProps> = ({ data }) => {
  const totalExpenses = data.recurring.reduce((sum, item) => sum + item.amount, 0);
  // Monthly savings available
  const monthlySavings = Math.max(0, data.income - totalExpenses);

  // Generate 12 months of projection
  // Assuming a simple 6% annual return on savings for the "Optimistic" line if invested, 
  // but keeping it simple to just accumulated cash for now to avoid confusion.
  const projectionData = Array.from({ length: 12 }, (_, i) => {
    const months = i + 1;
    return {
      month: `Month ${months}`,
      savings: monthlySavings * months,
    };
  });

  const formatYAxis = (val: number) => {
    if (val >= 100000) return `₹${(val/100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val/1000).toFixed(0)}k`;
    return `${val}`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg animate-fade-in">
      <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Savings Projection</h3>
            <p className="text-slate-500 text-sm">Accumulation over the next 12 months</p>
          </div>
          <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-600">
            <TrendingUp size={20} />
          </div>
      </div>
      
      <div className="h-72 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis 
                dataKey="month" 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                axisLine={false}
                tickLine={false}
                tickMargin={10}
            />
            <YAxis 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
                width={40}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#059669' }}
              formatter={(value: number) => [formatCurrency(value), 'Accumulated Savings']}
              labelStyle={{ color: '#64748b' }}
            />
            <Area 
                type="monotone" 
                dataKey="savings" 
                stroke="#059669" 
                fillOpacity={1} 
                fill="url(#colorSavings)" 
                strokeWidth={3}
                activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center text-sm">
          <span className="text-slate-500">Projected 1-Year Total:</span>
          <span className="text-xl font-bold text-slate-800">{formatCurrency(monthlySavings * 12)}</span>
      </div>
    </div>
  );
};

export default SavingsProjection;