import React, { useMemo } from 'react';
import { FinancialData } from '../types';
import FlowChart from './FlowChart';
import SavingsProjection from './SavingsProjection';
import { ChevronLeft, ChevronRight, TrendingUp, Wallet, ShieldAlert, Bell, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';

interface StepTargetsProps {
  data: FinancialData;
  onNext: () => void;
  onBack: () => void;
}

const StepTargets: React.FC<StepTargetsProps> = ({ data, onNext, onBack }) => {
  // Memoize calculations for performance
  const { totalExpenses, savings, savingsRate, healthZone, reminders } = useMemo(() => {
    const total = data.recurring.reduce((sum, item) => sum + item.amount, 0);
    const save = data.income - total;
    const rate = data.income > 0 ? Math.round((save / data.income) * 100) : 0;
    
    // Zone Logic
    let zone: { name: string; color: string; icon: React.ReactNode; desc: string } = {
      name: 'Vulnerable',
      color: 'text-red-600 border-red-200 bg-red-50',
      icon: <AlertTriangle size={24} />,
      desc: 'Expenses are high. Priority: Build emergency fund.'
    };

    if (rate >= 30) {
      zone = {
        name: 'Safe Zone',
        color: 'text-emerald-600 border-emerald-200 bg-emerald-50',
        icon: <CheckCircle2 size={24} />,
        desc: 'Excellent savings rate! You are ready for aggressive investing.'
      };
    } else if (rate >= 20) {
      zone = {
        name: 'Healthy',
        color: 'text-blue-600 border-blue-200 bg-blue-50',
        icon: <TrendingUp size={24} />,
        desc: 'Good balance. Try to optimize subscriptions to reach the Safe Zone.'
      };
    } else if (rate >= 10) {
      zone = {
        name: 'Balanced',
        color: 'text-amber-600 border-amber-200 bg-amber-50',
        icon: <AlertCircle size={24} />,
        desc: 'You are saving, but unexpected costs could derail you.'
      };
    }

    // Reminders Logic (Next 30 days)
    const today = new Date().getDate();
    const upcoming = data.recurring
      .map(item => {
        let daysLeft = item.date - today;
        if (daysLeft < 0) daysLeft += 30; // Rough approximation for next month
        return { ...item, daysLeft };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 4); // Top 4

    return { totalExpenses: total, savings: save, savingsRate: rate, healthZone: zone, reminders: upcoming };
  }, [data]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Financial Analysis</h2>
          <p className="text-slate-500 mt-1">Deep dive into your financial health zones and targets.</p>
        </div>
        <div className={`px-4 py-2 rounded-lg border flex items-center gap-3 ${healthZone.color}`}>
            {healthZone.icon}
            <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Current Status</p>
                <p className="font-bold">{healthZone.name}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Metrics & Reminders */}
        <div className="lg:col-span-1 space-y-6">
            {/* Metrics */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-lg space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                   <span className="text-slate-500 text-sm">Net Savings</span>
                   <span className={`text-xl font-bold ${savings >= 0 ? 'text-slate-800' : 'text-red-500'}`}>
                      ₹{savings.toLocaleString('en-IN')}
                   </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                   <span className="text-slate-500 text-sm">Savings Rate</span>
                   <span className="text-xl font-bold text-slate-800">{savingsRate}%</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-slate-500 text-sm">Active Goals</span>
                   <span className="text-xl font-bold text-slate-800">{data.goals.length}</span>
                </div>
                <div className="pt-2">
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                        {healthZone.desc}
                    </p>
                </div>
            </div>

            {/* Upcoming Reminders */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-lg">
                <div className="flex items-center gap-2 mb-4 text-slate-800">
                    <Bell size={18} className="text-amber-500" />
                    <h3 className="font-semibold">Upcoming Payments</h3>
                </div>
                <div className="space-y-3">
                    {reminders.length > 0 ? reminders.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="text-center min-w-[32px] p-1 bg-white rounded border border-slate-200 shadow-sm">
                                    <span className="block text-[10px] text-slate-400">DAY</span>
                                    <span className="block text-sm font-bold text-slate-800">{item.date}</span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                                    <p className="text-[10px] text-slate-500 uppercase">{item.type}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="block text-sm font-mono text-slate-600">₹{item.amount.toLocaleString()}</span>
                                <span className="block text-[10px] text-emerald-600">
                                    {item.daysLeft === 0 ? 'Today' : `in ${item.daysLeft} days`}
                                </span>
                            </div>
                        </div>
                    )) : (
                        <p className="text-slate-500 text-sm text-center py-4">No upcoming recurring items.</p>
                    )}
                </div>
            </div>
        </div>

        {/* Right Column: Visualizations */}
        <div className="lg:col-span-2 space-y-6">
             {/* Flow Visualization */}
            <div className="bg-white/50 p-1 rounded-xl border border-slate-200">
                <FlowChart data={data} />
            </div>
            
            {/* Savings Projection */}
            <div className="">
                <SavingsProjection data={data} />
            </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 pb-12">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all"
        >
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-8 py-3 rounded-lg font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20 transform active:scale-95 transition-all"
        >
          View Investment Plans <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default StepTargets;