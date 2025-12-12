import React from 'react';
import { FinancialData, Goal } from '../types';
import { User, DollarSign, Calendar, Target, ChevronRight } from 'lucide-react';

interface StepProfileProps {
  data: FinancialData;
  updateData: (newData: Partial<FinancialData>) => void;
  onNext: () => void;
}

const StepProfile: React.FC<StepProfileProps> = ({ data, updateData, onNext }) => {
  const [goalName, setGoalName] = React.useState('');
  const [goalMonths, setGoalMonths] = React.useState('');
  const [goalAmount, setGoalAmount] = React.useState('');

  const addGoal = () => {
    if (goalName) {
      const newGoal: Goal = { 
        name: goalName, 
        months: goalMonths ? parseInt(goalMonths) : undefined,
        targetAmount: goalAmount ? parseInt(goalAmount) : undefined,
        savedAmount: 0
      };
      updateData({ goals: [...data.goals, newGoal] });
      setGoalName('');
      setGoalMonths('');
      setGoalAmount('');
    }
  };

  const removeGoal = (index: number) => {
    const newGoals = [...data.goals];
    newGoals.splice(index, 1);
    updateData({ goals: newGoals });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Let's get to know you</h2>
        <p className="text-slate-500 mt-2">Start by telling us about your income and what you're saving for.</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xl space-y-6">
        {/* Personal Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <User size={16} className="text-emerald-600" /> Your Name
            </label>
            <input
              type="text"
              value={data.userName || ''}
              onChange={(e) => updateData({ userName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors focus:bg-white"
              placeholder="e.g. Alex Doe"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-600" /> Monthly Income (₹)
            </label>
            <input
              type="number"
              value={data.income || ''}
              onChange={(e) => updateData({ income: parseInt(e.target.value) || 0 })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors focus:bg-white"
              placeholder="e.g. 50000"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Calendar size={16} className="text-emerald-600" /> Salary Date
            </label>
            <input
              type="number"
              min="1" max="31"
              value={data.payday}
              onChange={(e) => updateData({ payday: parseInt(e.target.value) || 1 })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors focus:bg-white"
              placeholder="e.g. 1"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
               Target Savings
            </label>
             <select 
                value={data.preferences.risk}
                onChange={(e) => updateData({ preferences: { ...data.preferences, risk: e.target.value as any } })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none transition-colors focus:bg-white"
             >
                 <option value="balanced">Balanced Approach</option>
                 <option value="conservative">Conservative (Safe)</option>
                 <option value="growth">Aggressive Growth</option>
             </select>
          </div>
        </div>

        {/* Goals Section */}
        <div className="pt-6 border-t border-slate-100">
           <label className="text-sm font-medium text-slate-600 flex items-center gap-2 mb-4">
              <Target size={16} className="text-emerald-600" /> Financial Goals
           </label>
           
           <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4">
             <input
               type="text"
               value={goalName}
               onChange={(e) => setGoalName(e.target.value)}
               className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none focus:bg-white"
               placeholder="Goal (e.g. Buy Car)"
             />
             <input
               type="number"
               value={goalAmount}
               onChange={(e) => setGoalAmount(e.target.value)}
               className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none focus:bg-white"
               placeholder="Amount (₹)"
             />
             <div className="flex gap-2">
                <input
                    type="number"
                    value={goalMonths}
                    onChange={(e) => setGoalMonths(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none focus:bg-white"
                    placeholder="Months"
                />
                <button 
                    onClick={addGoal}
                    disabled={!goalName}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    Add
                </button>
             </div>
           </div>

           <div className="flex flex-wrap gap-2">
             {data.goals.map((g, i) => (
               <div key={i} className="bg-slate-100 border border-slate-200 rounded-full px-3 py-1 flex items-center gap-2 text-sm text-slate-700">
                 <span>
                    {g.name} 
                    {g.targetAmount ? ` (₹${(g.targetAmount/1000).toFixed(0)}k)` : ''} 
                    {g.months ? ` in ${g.months}mo` : ''}
                 </span>
                 <button onClick={() => removeGoal(i)} className="hover:text-red-500 text-slate-400"><span className="sr-only">Remove</span>×</button>
               </div>
             ))}
             {data.goals.length === 0 && <span className="text-slate-400 text-sm italic">No goals added yet.</span>}
           </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={data.income <= 0}
          className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold transition-all ${
            data.income > 0 
            ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 transform active:scale-95' 
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          Next Step <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default StepProfile;