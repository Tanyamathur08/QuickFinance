import React, { useEffect, useState } from 'react';
import { FinancialData } from '../types';
import { requestInvestmentAdvice, AdvicePlan } from '../services/geminiService';
import { Loader2, TrendingUp, Droplets, ArrowRightCircle, Sparkles, ChevronLeft, Check, PieChart as PieIcon, Lightbulb, Wallet, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface StepPlansProps {
  data: FinancialData;
  onBack: () => void;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];

const StepPlans: React.FC<StepPlansProps> = ({ data, onBack }) => {
  const [plans, setPlans] = useState<AdvicePlan[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<AdvicePlan | null>(null);

  useEffect(() => {
    const fetchAdvice = async () => {
      setLoading(true);
      try {
        const result = await requestInvestmentAdvice(data);
        setPlans(result);
      } catch (error) {
        console.error("Failed to fetch plans", error);
      } finally {
        setLoading(false);
      }
    };
    
    // Only fetch if not already fetched
    if (!plans) {
        fetchAdvice();
    }
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (selectedPlan) {
      return (
          <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-20">
              {/* Detail View Header */}
              <div className="flex items-center gap-4 mb-2">
                  <button 
                    onClick={() => setSelectedPlan(null)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                      <ChevronLeft size={24} className="text-slate-600" />
                  </button>
                  <div>
                      <h2 className="text-2xl font-bold text-slate-900">{selectedPlan.title}</h2>
                      <p className="text-emerald-600 text-sm font-semibold flex items-center gap-1">
                          <Sparkles size={14}/> Recommended Broker Guide
                      </p>
                  </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Breakdown & Benefit */}
                  <div className="lg:col-span-1 space-y-6">
                      {/* Asset Allocation Chart */}
                      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg">
                          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                              <PieIcon size={18} className="text-blue-500" /> Money Breakdown
                          </h3>
                          <div className="h-48">
                              <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                      <Pie
                                          data={selectedPlan.allocation}
                                          innerRadius={40}
                                          outerRadius={70}
                                          paddingAngle={5}
                                          dataKey="percent"
                                          nameKey="asset"
                                      >
                                          {selectedPlan.allocation.map((_, index) => (
                                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                          ))}
                                      </Pie>
                                      <Tooltip formatter={(val: number) => `${val}%`} />
                                      <Legend iconSize={10} layout="horizontal" verticalAlign="bottom" wrapperStyle={{fontSize: '10px'}} />
                                  </PieChart>
                              </ResponsiveContainer>
                          </div>
                          <div className="mt-4 space-y-2">
                              <p className="text-xs text-center text-slate-500 mb-3">Total Monthly Investment: <span className="font-bold text-slate-800">{formatCurrency(selectedPlan.monthly_amount)}</span></p>
                              {selectedPlan.allocation.map((item, idx) => (
                                  <div key={idx} className="flex justify-between items-center text-xs border-b border-slate-50 pb-1">
                                      <span className="flex items-center gap-2">
                                          <div className="w-2 h-2 rounded-full" style={{background: COLORS[idx % COLORS.length]}}></div>
                                          {item.asset}
                                      </span>
                                      <span className="font-mono">{formatCurrency((item.percent / 100) * selectedPlan.monthly_amount)}</span>
                                  </div>
                              ))}
                          </div>
                      </div>

                      {/* Budget Fit & Savings */}
                      <div className="bg-gradient-to-br from-emerald-50 to-white p-6 rounded-xl border border-emerald-100 shadow-md">
                          <h3 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
                              <Wallet size={16} /> Budget Impact
                          </h3>
                          <p className="text-sm text-slate-700 leading-relaxed mb-4">
                              {selectedPlan.budget_fit_reason}
                          </p>
                          
                          <div className="bg-white/60 p-3 rounded-lg border border-emerald-100">
                              <h4 className="text-xs font-bold text-emerald-700 uppercase mb-2 flex items-center gap-1">
                                  <Lightbulb size={12} /> Optimization Tips
                              </h4>
                              <ul className="space-y-2">
                                  {selectedPlan.savings_tips.map((tip, i) => (
                                      <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                                          <Check size={12} className="mt-0.5 text-emerald-500 shrink-0" />
                                          {tip}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      </div>
                  </div>

                  {/* Right Column: Execution Guide */}
                  <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
                      <div className="p-6 border-b border-slate-100 bg-slate-50">
                          <h3 className="text-xl font-bold text-slate-900">Execution Roadmap</h3>
                          <p className="text-sm text-slate-500">Step-by-step guide to executing this plan</p>
                      </div>
                      
                      <div className="p-6">
                          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                              {selectedPlan.execution_steps.map((step, idx) => (
                                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-100 group-hover:bg-emerald-500 group-hover:text-white text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors duration-300 font-bold">
                                          {idx + 1}
                                      </div>
                                      
                                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md hover:border-emerald-200">
                                          <div className="flex items-center justify-between space-x-2 mb-1">
                                              <div className="font-bold text-slate-900 text-sm">{step.title}</div>
                                          </div>
                                          <div className="text-slate-500 text-xs leading-relaxed">
                                              {step.detail}
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                      
                      <div className="p-6 bg-slate-50 border-t border-slate-200 text-center">
                          <button 
                            onClick={() => window.print()}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                              Save Plan as PDF
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  // Default List View
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up pb-20">
       <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <Sparkles className="text-amber-500" /> Investment Strategies
        </h2>
        <p className="text-slate-500 mt-2">Tailored plans based on your {data.preferences.risk} risk profile and surplus.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
             <Loader2 className="animate-spin text-emerald-500 mb-4" size={48} />
             <p className="text-slate-500">Consulting AI Advisor...</p>
        </div>
      ) : plans ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-slate-200 flex flex-col hover:border-emerald-500/50 hover:shadow-lg transition-all duration-300 shadow-md overflow-hidden group">
              <div className={`p-6 border-b border-slate-100 ${
                  idx === 0 ? 'bg-gradient-to-br from-blue-50 to-white' : 
                  idx === 1 ? 'bg-gradient-to-br from-purple-50 to-white' : 
                  'bg-gradient-to-br from-orange-50 to-white'
              }`}>
                 <h3 className={`text-xl font-bold ${
                     idx === 0 ? 'text-blue-600' : idx === 1 ? 'text-purple-600' : 'text-orange-600'
                 }`}>{plan.title}</h3>
                 <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-bold text-slate-800">{formatCurrency(plan.monthly_amount)}</span>
                    <span className="text-sm text-slate-500 font-medium">/mo</span>
                 </div>
              </div>
              
              <div className="p-6 flex-1 space-y-5">
                <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                    <TrendingUp size={18} />
                    <span>Target Returns: {plan.expected_return_range}</span>
                </div>

                <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Strategy</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{plan.rationale}</p>
                </div>

                <div>
                     <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2 flex items-center gap-1">
                        <Droplets size={12}/> Liquidity
                     </p>
                     <p className="text-sm text-slate-600">{plan.liquidity_note}</p>
                </div>
                
                <div className="pt-4 mt-auto">
                    <button 
                        onClick={() => setSelectedPlan(plan)}
                        className={`w-full py-3 rounded-lg font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 ${
                             idx === 0 ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' : 
                             idx === 1 ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-500/20' : 
                             'bg-orange-600 hover:bg-orange-500 shadow-orange-500/20'
                        }`}
                    >
                        Select Plan <ChevronRight size={16} />
                    </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-red-500">Failed to load plans. Please try again.</div>
      )}

      <div className="flex justify-start">
         <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all"
        >
          <ChevronLeft size={18} /> Review Targets
        </button>
      </div>
    </div>
  );
};

export default StepPlans;