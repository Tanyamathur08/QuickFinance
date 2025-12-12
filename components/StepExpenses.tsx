import React from 'react';
import { FinancialData, RecurringItem, RecurringType } from '../types';
import { CreditCard, Trash2, Plus, ChevronRight, ChevronLeft } from 'lucide-react';

interface StepExpensesProps {
  data: FinancialData;
  updateData: (newData: Partial<FinancialData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepExpenses: React.FC<StepExpensesProps> = ({ data, updateData, onNext, onBack }) => {
  const [newItem, setNewItem] = React.useState<RecurringItem>({
    name: '',
    amount: 0,
    date: 1,
    type: 'bill'
  });

  const addItem = () => {
    if (newItem.name && newItem.amount > 0) {
      updateData({ recurring: [...data.recurring, newItem] });
      setNewItem({ name: '', amount: 0, date: 1, type: 'bill' });
    }
  };

  const removeItem = (index: number) => {
    const newRec = [...data.recurring];
    newRec.splice(index, 1);
    updateData({ recurring: newRec });
  };

  const totalExpenses = data.recurring.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Track your Outflows</h2>
        <p className="text-slate-500 mt-2">Add rent, EMIs, groceries, and existing investments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="md:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-xl h-fit">
           <h3 className="text-lg font-semibold text-slate-800 mb-4">Add Expense</h3>
           <div className="space-y-4">
              <input
                type="text"
                placeholder="Name (e.g. Rent)"
                value={newItem.name}
                onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
              />
              <input
                type="number"
                placeholder="Amount (₹)"
                value={newItem.amount || ''}
                onChange={(e) => setNewItem({...newItem, amount: parseInt(e.target.value) || 0})}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                 <div>
                    <label className="text-xs text-slate-500 block mb-1">Date</label>
                    <input
                        type="number"
                        min="1" max="31"
                        value={newItem.date}
                        onChange={(e) => setNewItem({...newItem, date: parseInt(e.target.value) || 1})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                 </div>
                 <div>
                    <label className="text-xs text-slate-500 block mb-1">Type</label>
                    <select
                        value={newItem.type}
                        onChange={(e) => setNewItem({...newItem, type: e.target.value as RecurringType})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-slate-900 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                    >
                        <option value="bill">Bill</option>
                        <option value="emi">EMI</option>
                        <option value="subscription">Sub</option>
                        <option value="invest">Invest</option>
                    </select>
                 </div>
              </div>
              <button 
                onClick={addItem}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Plus size={16} /> Add Item
              </button>
           </div>
        </div>

        {/* List Column */}
        <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xl flex flex-col min-h-[400px]">
           <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
               <h3 className="text-lg font-semibold text-slate-800">Your Recurring Items</h3>
               <span className="text-emerald-600 font-mono font-medium">
                   Total: ₹{totalExpenses.toLocaleString('en-IN')}
               </span>
           </div>

           <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
               {data.recurring.length === 0 ? (
                   <div className="text-center text-slate-400 py-10 flex flex-col items-center">
                       <CreditCard size={32} className="mb-2 opacity-50" />
                       <p>No expenses added yet.</p>
                   </div>
               ) : (
                   data.recurring.map((item, idx) => (
                       <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                           <div className="flex items-center gap-3">
                               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                   item.type === 'emi' ? 'bg-red-50 text-red-500' : 
                                   item.type === 'invest' ? 'bg-purple-50 text-purple-600' :
                                   'bg-slate-200 text-slate-600'
                               }`}>
                                   {item.date}
                               </div>
                               <div>
                                   <p className="text-sm font-medium text-slate-800">{item.name}</p>
                                   <p className="text-xs text-slate-500 capitalize">{item.type}</p>
                               </div>
                           </div>
                           <div className="flex items-center gap-3">
                               <span className="text-sm font-mono text-slate-600">₹{item.amount.toLocaleString()}</span>
                               <button onClick={() => removeItem(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                                   <Trash2 size={16} />
                               </button>
                           </div>
                       </div>
                   ))
               )}
           </div>
        </div>
      </div>

      <div className="flex justify-between">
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
          See Analysis <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default StepExpenses;