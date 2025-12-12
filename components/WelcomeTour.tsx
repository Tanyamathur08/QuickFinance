import React, { useState } from 'react';
import { User, List, PieChart, Sparkles, ArrowRight, Check, X } from 'lucide-react';

interface WelcomeTourProps {
  onComplete: () => void;
}

const WelcomeTour: React.FC<WelcomeTourProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Welcome to QuickFinance",
      desc: "Your intelligent financial companion. Let's take a quick look at how to master your money flow.",
      icon: <Sparkles size={48} className="text-emerald-500" />,
      color: "from-emerald-50 to-teal-50"
    },
    {
      title: "1. Define Profile",
      desc: "Start by entering your income, pay date, and setting your financial goals.",
      icon: <User size={48} className="text-blue-500" />,
      color: "from-blue-50 to-indigo-50"
    },
    {
      title: "2. Track Expenses",
      desc: "List your fixed recurring expenses like Rent, EMIs, and Subscriptions.",
      icon: <List size={48} className="text-orange-500" />,
      color: "from-orange-50 to-red-50"
    },
    {
      title: "3. Analyze & Plan",
      desc: "Visualize your cash flow, check your Health Zone, and get AI-driven investment advice.",
      icon: <PieChart size={48} className="text-purple-500" />,
      color: "from-purple-50 to-pink-50"
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 transition-colors z-20"
        >
          <X size={20} />
        </button>

        <div className={`h-40 bg-gradient-to-br ${steps[step].color} flex items-center justify-center relative overflow-hidden transition-colors duration-500`}>
           <div className="absolute inset-0 bg-grid-slate-100/[0.5] bg-[size:20px_20px]"></div>
           <div className="relative z-10 p-6 bg-white/80 rounded-full border border-white/50 shadow-lg backdrop-blur-sm transform transition-all duration-500 scale-100">
             {steps[step].icon}
           </div>
        </div>

        <div className="p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 transition-all duration-300">{steps[step].title}</h2>
          <p className="text-slate-600 text-lg leading-relaxed min-h-[80px]">
            {steps[step].desc}
          </p>
          
          <div className="flex justify-center gap-2 py-4">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? 'w-8 bg-emerald-500' : 'w-2 bg-slate-200'}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group"
          >
            {step === steps.length - 1 ? (
              <>Get Started <Check size={20} /></>
            ) : (
              <>Next Step <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeTour;
