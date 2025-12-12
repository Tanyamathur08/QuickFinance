import React from 'react';
import { FinancialData, Goal } from '../types';
import { Target, ChevronRight, ChevronLeft, TrendingUp, AlertTriangle, CheckCircle2, PiggyBank, Pencil } from 'lucide-react';

interface StepGoalsProps {
  data: FinancialData;
  updateData: (newData: Partial<FinancialData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepGoals: React.FC<StepGoalsProps> = ({ data, updateData, onNext, onBack }) => {
  const totalExpenses = data.recurring.reduce((sum, item) => sum + item.amount, 0);
  const availableSurplus = Math.max(0, data.income - totalExpenses);

  const updateGoalSavedAmount = (index: number, val: string) => {
    const newGoals = [...data.goals];
    newGoals[index] = { ...newGoals[index], savedAmount: parseInt(val) || 0 };
    updateData({ goals: newGoals });
  };

  // Calculate total monthly need across all valid goals
  const totalMonthlyNeed = data.goals.reduce((sum, goal) => {
    if (goal.targetAmount && goal.months) {
      const remaining = Math.max(0, goal.targetAmount - (goal.savedAmount || 0));
      return sum + (remaining / goal.months);
    }
    return sum;
  }, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <Target className="text-emerald-500" /> Goal Monitor
        </h2>
        <p className="text-slate-500 mt-2">Track progress and check if your goals are realistic given your surplus.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Summary Card */}
          <div className="md:col-span-2 bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl text-white">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                  <div className="flex-1 text-center sm:text-left">
                      <p className="text-slate-400 text-sm uppercase tracking-wide font-medium">Available Monthly Surplus</p>
                      <p className="text-3xl font-bold text-emerald-400 mt-1">{formatCurrency(availableSurplus)}</p>
                      <p className="text-xs text-slate-500 mt-1">Income - Expenses</p>
                  </div>
                  
                  <div className="hidden sm:block w-px h-16 bg-slate-700"></div>

                  <div className="flex-1 text-center sm:text-left">
                      <p className="text-slate-400 text-sm uppercase tracking-wide font-medium">Required for Goals</p>
                      <p className={`text-3xl font-bold mt-1 ${totalMonthlyNeed > availableSurplus ? 'text-red-400' : 'text-blue-400'}`}>
                          {formatCurrency(totalMonthlyNeed)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Total monthly savings needed</p>
                  </div>

                  <div className="flex-1">
                      {totalMonthlyNeed > availableSurplus ? (
                           <div className="bg-red-500/20 border border-red-500/50 p-3 rounded-lg flex items-start gap-3">
                               <AlertTriangle className="text-red-400 shrink-0" size={20} />
                               <div>
                                   <p className="text-sm font-bold text-red-200">Deficit: {formatCurrency(totalMonthlyNeed - availableSurplus)}</p>
                                   <p className="text-xs text-red-300/80">You need to increase income or extend goal timelines.</p>
                               </div>
                           </div>
                      ) : (
                           <div className="bg-emerald-500/20 border border-emerald-500/50 p-3 rounded-lg flex items-start gap-3">
                               <CheckCircle2 className="text-emerald-400 shrink-0" size={20} />
                               <div>
                                   <p className="text-sm font-bold text-emerald-200">On Track!</p>
                                   <p className="text-xs text-emerald-300/80">You have enough surplus to meet all targets.</p>
                               </div>
                           </div>
                      )}
                  </div>
              </div>
          </div>

          {/* Goal Cards */}
          <div className="md:col-span-2 space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <PiggyBank size={20} className="text-blue-500" /> Your Targets
              </h3>
              
              {data.goals.length === 0 ? (
                  <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
                      No goals added yet. Go back to Profile to add them.
                  </div>
              ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.goals.map((goal, idx) => {
                          const target = goal.targetAmount || 0;
                          const saved = goal.savedAmount || 0;
                          const months = goal.months || 12;
                          const remaining = Math.max(0, target - saved);
                          const monthlyNeed = remaining / months;
                          const progress = target > 0 ? (saved / target) * 100 : 0;
                          const isFeasible = monthlyNeed <= availableSurplus; // Simple check per goal, ideally checked against remaining surplus

                          return (
                              <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-start mb-4">
                                      <div>
                                          <h4 className="font-bold text-slate-800 text-lg">{goal.name}</h4>
                                          {target > 0 && (
                                              <p className="text-sm text-slate-500">Target: {formatCurrency(target)} in {months} mo</p>
                                          )}
                                      </div>
                                      <div className={`p-2 rounded-lg ${isFeasible ? 'bg-emerald-50' : 'bg-red-50'}`}>
                                          {isFeasible ? <TrendingUp size={20} className="text-emerald-500"/> : <AlertTriangle size={20} className="text-red-500"/>}
                                      </div>
                                  </div>

                                  {target > 0 ? (
                                      <>
                                          <div className="mb-4">
                                               <div className="flex justify-between text-xs text-slate-500 mb-1">
                                                   <span>Progress</span>
                                                   <span>{Math.round(progress)}%</span>
                                               </div>
                                               <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                                   <div 
                                                       className={`h-full rounded-full transition-all duration-1000 ${progress >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                                                       style={{width: `${Math.min(100, progress)}%`}}
                                                   ></div>
                                               </div>
                                          </div>

                                          <div className="flex items-center gap-2 mb-4 bg-slate-50 p-2 rounded-lg border border-slate-100">
                                              <Pencil size={14} className="text-slate-400" />
                                              <input 
                                                  type="number"
                                                  value={saved > 0 ? saved : ''}
                                                  onChange={(e) => updateGoalSavedAmount(idx, e.target.value)}
                                                  placeholder="Add saved amount..."
                                                  className="bg-transparent text-sm w-full outline-none text-slate-700 placeholder-slate-400"
                                              />
                                          </div>

                                          <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                                              <span className="text-xs text-slate-500">Monthly Need</span>
                                              <span className={`font-bold font-mono ${monthlyNeed > availableSurplus ? 'text-red-500' : 'text-slate-700'}`}>
                                                  {formatCurrency(monthlyNeed)}
                                              </span>
                                          </div>
                                      </>
                                  ) : (
                                      <div className="text-sm text-slate-400 italic py-4">
                                          Set a target amount in Profile to see breakdown.
                                      </div>
                                  )}
                              </div>
                          );
                      })}
                  </div>
              )}
          </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all"
        >
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-8 py-3 rounded-lg font-bold bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 transform active:scale-95 transition-all"
        >
          Analysis <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default StepGoals;