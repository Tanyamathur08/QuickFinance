import React, { useState } from 'react';
import { FinancialData, CustomReminder } from '../types';
import { Bell, Calendar, Plus, Trash2, AlertCircle, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';

interface StepRemindersProps {
  data: FinancialData;
  updateData: (newData: Partial<FinancialData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepReminders: React.FC<StepRemindersProps> = ({ data, updateData, onNext, onBack }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');

  const addReminder = () => {
    if (!title || !amount || !date) return;

    const newReminder: CustomReminder = {
      id: Date.now().toString(),
      title,
      amount: parseFloat(amount),
      dueDate: date,
      priority: 'high',
      isPaid: false
    };

    const currentReminders = data.customReminders || [];
    updateData({ customReminders: [...currentReminders, newReminder].sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) });
    
    setTitle('');
    setAmount('');
    setDate('');
  };

  const removeReminder = (id: string) => {
    const currentReminders = data.customReminders || [];
    updateData({ customReminders: currentReminders.filter(r => r.id !== id) });
  };

  const togglePaid = (id: string) => {
      const currentReminders = data.customReminders || [];
      updateData({ 
          customReminders: currentReminders.map(r => r.id === id ? { ...r, isPaid: !r.isPaid } : r)
      });
  };

  const getDaysDiff = (dateStr: string) => {
      const diff = new Date(dateStr).getTime() - new Date().getTime();
      return Math.ceil(diff / (1000 * 3600 * 24));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Important Reminders</h2>
        <p className="text-slate-500 mt-2">Track specific high-priority payments like School Fees, Insurance, or Taxes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Add New Section */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Plus className="text-emerald-500" size={20} /> Add Important Reminder
            </h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Kids School Fee Term 1"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
                        <input 
                            type="number" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="₹ 0.00"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Due Date</label>
                        <input 
                            type="date" 
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                    </div>
                </div>
                <button 
                    onClick={addReminder}
                    disabled={!title || !amount || !date}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <Bell size={18} /> Set Reminder
                </button>
            </div>
        </div>

        {/* List Section */}
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Calendar className="text-blue-500" size={20} /> Upcoming Alerts
            </h3>

            {!data.customReminders || data.customReminders.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
                    <AlertCircle className="mx-auto text-slate-300 mb-3" size={32} />
                    <p className="text-slate-500 text-sm">No important reminders set.</p>
                </div>
            ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                    {data.customReminders.map((item) => {
                        const daysLeft = getDaysDiff(item.dueDate);
                        const isUrgent = daysLeft >= 0 && daysLeft <= 7;
                        
                        return (
                            <div key={item.id} className={`p-4 rounded-xl border transition-all ${
                                item.isPaid 
                                ? 'bg-slate-50 border-slate-200 opacity-60' 
                                : isUrgent 
                                    ? 'bg-red-50 border-red-200 shadow-sm' 
                                    : 'bg-white border-slate-200 shadow-sm'
                            }`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => togglePaid(item.id)}
                                            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                                item.isPaid 
                                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                                : 'border-slate-300 hover:border-emerald-500 text-transparent'
                                            }`}
                                        >
                                            <CheckCircle2 size={14} />
                                        </button>
                                        <div>
                                            <h4 className={`font-semibold ${item.isPaid ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                                {item.title}
                                            </h4>
                                            <p className="text-xs text-slate-500">Due: {item.dueDate}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-700">₹{item.amount.toLocaleString()}</p>
                                        {!item.isPaid && (
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                                isUrgent ? 'bg-red-100 text-red-600' : 
                                                daysLeft < 0 ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-600'
                                            }`}>
                                                {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft} days left`}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {!item.isPaid && (
                                    <div className="flex justify-end mt-2">
                                        <button 
                                            onClick={() => removeReminder(item.id)}
                                            className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                                        >
                                            <Trash2 size={12} /> Remove
                                        </button>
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
          Analyze Targets <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default StepReminders;