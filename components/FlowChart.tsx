import React from 'react';
import { FinancialData } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';

interface FlowChartProps {
  data: FinancialData;
}

const FlowChart: React.FC<FlowChartProps> = ({ data }) => {
  const expenses = data.recurring.reduce((sum, item) => 
    ['bill', 'subscription', 'emi'].includes(item.type) ? sum + item.amount : sum, 0);
  
  const investments = data.recurring.reduce((sum, item) => 
    item.type === 'invest' ? sum + item.amount : sum, 0);

  const remaining = Math.max(0, data.income - expenses - investments);

  const flowData = [
    { name: 'Income', amount: data.income, fill: '#10b981' }, // Emerald
    { name: 'Fixed Costs', amount: expenses, fill: '#ef4444' }, // Red
    { name: 'Investments', amount: investments, fill: '#8b5cf6' }, // Violet
    { name: 'Savings/Safe', amount: remaining, fill: '#3b82f6' }, // Blue
  ];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg animate-fade-in">
      <h3 className="text-lg font-semibold text-slate-800 mb-6">Financial Flow</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={flowData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis 
              dataKey="name" 
              type="category" 
              tick={{ fill: '#64748b', fontSize: 12 }} 
              width={100}
            />
            <Tooltip 
              cursor={{fill: '#f1f5f9', opacity: 1}}
              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => formatCurrency(value)}
            />
            <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={32}>
              {flowData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {flowData.map((item, idx) => (
           <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
             <div className="text-xs text-slate-500">{item.name}</div>
             <div className="text-sm font-bold" style={{ color: item.fill }}>{formatCurrency(item.amount)}</div>
           </div>
        ))}
      </div>
    </div>
  );
};

export default FlowChart;