import React, { useState, useEffect } from 'react';
import { FinancialData, RecurringItem } from '../types';
import { requestInvestmentAdvice, AdvicePlan } from '../services/geminiService';
import FlowChart from './FlowChart';
import InvestList from './InvestList';
import MandateModal from './MandateModal';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { IndianRupee, Calendar, TrendingUp, ShieldAlert, Wallet, CreditCard, Sparkles, X, Loader2, Info, ArrowRightCircle, Droplets } from 'lucide-react';

interface DashboardProps {
  data: FinancialData;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6366f1', '#8b5cf6'];

// Animated Counter Component
const CountUp: React.FC<{ end: number; duration?: number; prefix?: string; suffix?: string }> = ({ 
  end, 
  duration = 1500, 
  prefix = '', 
  suffix = '' 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = time - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Ease out expo
      const ease = percentage === 1 ? 1 : 1 - Math.pow(2, -10 * percentage);
      
      setCount(Math.floor(ease * end));

      if (progress < duration) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0
  }).format(count);

  return <span aria-live="polite">{prefix}{formatted}{suffix}</span>;
};

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [selectedItem, setSelectedItem] = useState<RecurringItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Advice State
  const [plans, setPlans] = useState<AdvicePlan[] | null>(null);
  const [isAdviceLoading, setIsAdviceLoading] = useState(false);
  const [isAdviceModalOpen, setIsAdviceModalOpen] = useState(false);

  // Derived Metrics
  const totalExpenses = data.recurring.reduce((sum, item) => sum + item.amount, 0);
  const savings = data.income - totalExpenses;
  const savingsRate = data.income > 0 ? Math.round((savings / data.income) * 100) : 0;
  
  const investments = data.recurring.filter(item => item.type === 'invest');
  const otherRecurring = data.recurring.filter(item => item.type !== 'invest');

  // Chart Data
  const typeGroups = data.recurring.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + item.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(typeGroups).map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: typeGroups[type]
  }));
  
  if (savings > 0) {
      pieData.push({ name: 'Available', value: savings });
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleItemClick = (item: RecurringItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleGetAdvice = async () => {
    setIsAdviceModalOpen(true);
    if (!plans && !isAdviceLoading) {
      setIsAdviceLoading(true);
      try {
        const result = await requestInvestmentAdvice(data);
        setPlans(result);
      } catch (e) {
        console.error("Failed to fetch advice", e);
      } finally {
        setIsAdviceLoading(false);
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* E-Mandate Modal */}
      <MandateModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        item={selectedItem} 
      />

      {/* Advice Modal */}
      {isAdviceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="advice-title">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900/50 shrink-0">
              <div>
                <h2 id="advice-title" className="text-xl font-semibold text-white flex items-center gap-2">
                  <Sparkles className="text-amber-400" size={20} /> AI Investment Scenarios
                </h2>
                <p className="text-slate-400 text-xs mt-1">Select a plan that fits your current goals.</p>
              </div>
              <button onClick={() => setIsAdviceModalOpen(false)} className="text-slate-400 hover:text-white transition-colors" aria-label="Close modal">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              {isAdviceLoading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                  <Loader2 className="animate-spin text-emerald-500" size={48} />
                  <p className="text-slate-400 text-sm animate-pulse">Consulting AI Advisor...</p>
                </div>
              ) : plans ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan, idx) => (
                    <div key={idx} className="bg-slate-800/50 rounded-xl border border-slate-700 flex flex-col hover:border-emerald-500/50 transition-colors duration-300">
                      <div className={`p-4 border-b border-slate-700/50 rounded-t-xl ${
                          idx === 0 ? 'bg-blue-900/10' : idx === 1 ? 'bg-purple-900/10' : 'bg-orange-900/10'
                      }`}>
                         <h3 className={`text-lg font-bold ${
                             idx === 0 ? 'text-blue-400' : idx === 1 ? 'text-purple-400' : 'text-orange-400'
                         }`}>{plan.title}</h3>
                         <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-bold text-white">{formatCurrency(plan.monthly_amount)}</span>
                            <span className="text-xs text-slate-500">/mo</span>
                         </div>
                      </div>
                      
                      <div className="p-5 flex-1 space-y-4">
                        <div className="flex items-center gap-2 text-sm text-emerald-400 font-medium bg-emerald-500/10 p-2 rounded-lg">
                            <TrendingUp size={16} />
                            <span>Exp. Returns: {plan.expected_return_range}</span>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Why this?</p>
                            <p className="text-sm text-slate-300 leading-relaxed">{plan.rationale}</p>
                        </div>

                        <div>
                             <p className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center gap-1">
                                <Droplets size={12}/> Liquidity
                             </p>
                             <p className="text-xs text-slate-400">{plan.liquidity_note}</p>
                        </div>

                        <div className="pt-2">
                             <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Next Steps</p>
                             <ul className="space-y-2">
                                 {plan.next_steps.map((step, sIdx) => (
                                     <li key={sIdx} className="text-xs text-slate-300 flex items-start gap-2">
                                         <ArrowRightCircle size={12} className="mt-0.5 shrink-0 text-slate-500" />
                                         {step}
                                     </li>
                                 ))}
                             </ul>
                        </div>
                      </div>
                      
                      <div className="p-4 border-t border-slate-700/50 mt-auto">
                          <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors">
                              Select Plan
                          </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 py-12">
                  <p>Unable to generate advice at this moment.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-white tracking-tight">Financial Overview</h2>
           <p className="text-slate-400 text-sm">Snapshot of your monthly flow</p>
        </div>
        <button 
          onClick={handleGetAdvice}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg shadow-violet-500/25 transition-all transform active:scale-95 group"
        >
          <Sparkles size={16} className="text-amber-300 group-hover:animate-pulse" />
          Get Investment Plans
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Key Financial Metrics">
        
        {/* Income Card */}
        <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden group hover:border-slate-600 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Monthly Income</h3>
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
               <IndianRupee size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            <CountUp end={data.income} prefix="₹" />
          </p>
          <div className="mt-3 flex items-center text-xs text-slate-500">
             <Calendar size={12} className="mr-1.5" /> Credit day: <span className="text-slate-300 ml-1">{data.payday}</span>
          </div>
        </div>

        {/* Commitments Card */}
        <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden hover:border-slate-600 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Commitments</h3>
            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
               <CreditCard size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            <CountUp end={totalExpenses} prefix="₹" />
          </p>
          <div className="mt-3 flex items-center text-xs text-rose-400">
             {data.recurring.length} items active
          </div>
        </div>

        {/* Net Savings Card */}
        <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden hover:border-slate-600 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Net Savings</h3>
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
               <Wallet size={18} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${savings >= 0 ? 'text-white' : 'text-red-400'}`}>
            <CountUp end={savings} prefix="₹" />
          </p>
          <div className="mt-3 flex items-center text-xs text-slate-500">
             Available for goals
          </div>
        </div>

        {/* Savings Rate Card */}
        <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden hover:border-slate-600 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Savings Rate</h3>
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
               <TrendingUp size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            <CountUp end={savingsRate} suffix="%" />
          </p>
          <div className="mt-3 text-xs">
            {savingsRate >= 20 ? (
                <span className="text-emerald-400 flex items-center gap-1">Healthy <CheckIcon /></span>
            ) : (
                <span className="text-amber-400 flex items-center gap-1">Room to improve</span>
            )}
          </div>
        </div>
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" role="region" aria-label="Charts">
        <FlowChart data={data} />
        
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">Allocation Breakdown</h3>
            <Info size={16} className="text-slate-500 cursor-help" aria-label="Allocation details" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value: number) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
              {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs text-slate-300">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} aria-hidden="true"></div>
                      {entry.name}
                  </div>
              ))}
          </div>
        </div>
      </div>

      {/* Lists Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" role="region" aria-label="Detailed Lists">
        <InvestList items={investments} onItemClick={handleItemClick} />

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <CreditCard size={18} className="text-cyan-400"/> Bills & Subscriptions
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-3" role="list">
              {otherRecurring.sort((a,b) => a.date - b.date).map((item, idx) => (
                <div 
                  key={idx} 
                  role="listitem"
                  onClick={() => handleItemClick(item)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleItemClick(item)}
                  tabIndex={0}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${
                        item.type === 'emi' ? 'bg-red-500/20 text-red-400' : 
                        item.type === 'bill' ? 'bg-orange-500/20 text-orange-400' :
                        'bg-slate-600 text-slate-300'
                    }`}>
                        {item.date}
                    </div>
                    <div>
                        <p className="font-medium text-slate-200">{item.name}</p>
                        <p className="text-xs text-slate-500 capitalize">{item.type}</p>
                    </div>
                  </div>
                  <span className="font-mono font-medium text-slate-300">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
              {otherRecurring.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No recurring bills found.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Goals & Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="region" aria-label="Goals and Risk">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
             <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <ShieldAlert size={18} className="text-emerald-400" /> Financial Goals
            </h3>
            {data.goals.length > 0 ? (
                <div className="space-y-4">
                    {data.goals.map((goal, idx) => (
                        <div key={idx} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start mb-2">
                                <span className="font-medium text-emerald-300">{goal.name}</span>
                            </div>
                            {goal.months && (
                                <div className="text-xs text-slate-500">
                                    Target duration: <span className="text-slate-300">{goal.months} months</span>
                                </div>
                            )}
                            <div className="w-full bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden" role="progressbar" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}>
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '25%' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-slate-500 text-center py-8">No specific goals identified.</div>
            )}
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
             <h3 className="text-lg font-semibold text-white mb-4">Risk Profile</h3>
             <div className="flex flex-col items-center justify-center py-6">
                <div className="relative w-full h-4 bg-slate-700 rounded-full mb-8" role="img" aria-label={`Risk meter indicating ${data.preferences.risk}`}>
                    <div className="absolute top-0 left-0 h-full w-1/3 bg-blue-500/30 rounded-l-full"></div>
                    <div className="absolute top-0 left-1/3 h-full w-1/3 bg-purple-500/30"></div>
                    <div className="absolute top-0 right-0 h-full w-1/3 bg-orange-500/30 rounded-r-full"></div>
                    
                    {/* Indicator */}
                    <div className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 border-2 border-white rounded-full bg-slate-900 shadow-xl transition-all duration-1000 ${
                        data.preferences.risk === 'conservative' ? 'left-[16%]' :
                        data.preferences.risk === 'balanced' ? 'left-[50%]' : 'left-[84%]'
                    }`}></div>
                </div>
                <div className="flex justify-between w-full text-xs text-slate-400 uppercase tracking-wider font-semibold">
                    <span>Conservative</span>
                    <span>Balanced</span>
                    <span>Growth</span>
                </div>
                <div className="mt-6 text-center">
                    <p className="text-slate-300">
                        Profile: <span className="text-emerald-400 font-bold capitalize">{data.preferences.risk}</span>
                    </p>
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};

// Helper Icon for Savings Rate
const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

export default Dashboard;
