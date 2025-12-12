import React from 'react';
import { RecurringItem } from '../types';
import { X, CheckCircle, Shield } from 'lucide-react';

interface MandateModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: RecurringItem | null;
}

const MandateModal: React.FC<MandateModalProps> = ({ isOpen, onClose, item }) => {
  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl max-w-md w-full overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Shield className="text-emerald-500" size={20} />
            <h3 className="text-white font-semibold">Setup E-Mandate</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 text-center">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Authorization Request</p>
            <p className="text-2xl font-bold text-white">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(item.amount)}
            </p>
            <p className="text-emerald-400 text-sm mt-1">Monthly on the {item.date}{item.date === 1 ? 'st' : item.date === 2 ? 'nd' : item.date === 3 ? 'rd' : 'th'}</p>
          </div>

          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex justify-between border-b border-slate-700 pb-2">
              <span className="text-slate-500">Beneficiary</span>
              <span className="font-medium">{item.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-700 pb-2">
              <span className="text-slate-500">Category</span>
              <span className="uppercase text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-200">{item.type}</span>
            </div>
            <div className="flex justify-between border-b border-slate-700 pb-2">
              <span className="text-slate-500">Frequency</span>
              <span className="font-medium">Monthly</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            By proceeding, you authorize FinParse AI to simulate a mandate deduction from your linked bank account. No actual money is moved.
          </p>
        </div>

        {/* Footer */}
        <div className="p-6 pt-0">
          <button 
            onClick={onClose}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
          >
            <CheckCircle size={18} /> Approve Mandate
          </button>
        </div>
      </div>
    </div>
  );
};

export default MandateModal;
