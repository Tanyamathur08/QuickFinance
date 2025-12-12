import React, { useState, useMemo } from 'react';
import LoginPage from './components/LoginPage';
import StepProfile from './components/StepProfile';
import StepExpenses from './components/StepExpenses';
import StepReminders from './components/StepReminders';
import StepGoals from './components/StepGoals';
import StepTargets from './components/StepTargets';
import StepPlans from './components/StepPlans';
import AiAssistant from './components/AiAssistant';
import WelcomeTour from './components/WelcomeTour';
import SmartScanner from './components/SmartScanner';
import { FinancialData } from './types';
import { Activity, LogOut, Bell, X, Camera } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [step, setStep] = useState(1);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Central State for the Wizard
  const [data, setData] = useState<FinancialData>({
    userName: '',
    income: 0,
    payday: 1,
    recurring: [],
    customReminders: [],
    goals: [],
    preferences: { risk: 'balanced' }
  });

  const handleUpdateData = (newData: Partial<FinancialData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const handleLogin = () => {
      setIsAuthenticated(true);
      setShowTour(true); // Show tour on login
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setStep(1);
    setData({
      userName: '',
      income: 0,
      payday: 1,
      recurring: [],
      customReminders: [],
      goals: [],
      preferences: { risk: 'balanced' }
    });
  };

  const handleStepClick = (stepId: number) => {
    if (data.income > 0 || stepId < step) {
        setStep(stepId);
    }
  };

  const handleScanComplete = (scannedData: Partial<FinancialData>) => {
      handleUpdateData(scannedData);
      setShowScanner(false);
      // Auto advance to expenses if income was found
      if (scannedData.income && scannedData.income > 0) {
          setStep(2);
      }
  };

  // Memoize Reminders for Header Notification (Combined Recurring + Custom)
  const allNotifications = useMemo(() => {
    const today = new Date().getDate();
    const todayFull = new Date();
    
    // Recurring Items (Monthly)
    const recurringAlerts = data.recurring
      .map(item => {
        let daysLeft = item.date - today;
        if (daysLeft < 0) daysLeft += 30; 
        return { 
            id: `rec-${item.name}`,
            name: item.name, 
            amount: item.amount, 
            daysLeft, 
            type: item.type,
            dateDisplay: `Day ${item.date}` 
        };
      });

    // Custom Reminders (Specific Dates)
    const customAlerts = (data.customReminders || [])
      .filter(r => !r.isPaid)
      .map(item => {
          const diff = new Date(item.dueDate).getTime() - todayFull.getTime();
          const daysLeft = Math.ceil(diff / (1000 * 3600 * 24));
          // Filter out things way in the future (> 30 days) for the bell dropdown
          return {
              id: item.id,
              name: item.title,
              amount: item.amount,
              daysLeft,
              type: 'alert',
              dateDisplay: item.dueDate
          };
      })
      .filter(r => r.daysLeft >= -5 && r.daysLeft <= 30); // Show recent overdue and next 30 days

    return [...recurringAlerts, ...customAlerts].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);
  }, [data.recurring, data.customReminders]);

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-inter text-slate-900">
      {/* Tour Overlay */}
      {showTour && <WelcomeTour onComplete={() => setShowTour(false)} />}
      
      {/* Scanner Overlay */}
      {showScanner && <SmartScanner onScanComplete={handleScanComplete} onClose={() => setShowScanner(false)} />}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 backdrop-blur-md bg-opacity-90 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/10 p-2 rounded-lg">
                <Activity className="text-emerald-600" size={24} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-cyan-600">
              QuickFinance
            </h1>
          </div>
          <div className="flex items-center gap-3">
             {data.userName && (
                 <span className="text-sm text-slate-500 hidden sm:block">Hello, {data.userName}</span>
             )}
             
             {/* Scan Button */}
             <button
                onClick={() => setShowScanner(true)}
                className="hidden sm:flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
             >
                <Camera size={16} /> Scan Budget
             </button>

             {/* Notification Bell */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition-colors relative"
                >
                  <Bell size={20} />
                  {allNotifications.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                </button>

                {/* Dropdown */}
                {showNotifications && (
                    <div className="absolute right-0 top-12 w-80 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-[60] animate-fade-in-up">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                            <h3 className="text-sm font-semibold text-slate-800">Upcoming Alerts</h3>
                            <button onClick={() => setShowNotifications(false)}><X size={14} className="text-slate-500"/></button>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {allNotifications.length > 0 ? (
                                allNotifications.map((item, i) => (
                                    <div key={i} className="p-3 border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium text-slate-800">{item.name}</span>
                                            <span className={`text-xs font-mono ${item.daysLeft <= 3 ? 'text-red-500 font-bold' : 'text-emerald-600'}`}>
                                                {item.daysLeft < 0 ? 'Overdue' : item.daysLeft === 0 ? 'Today' : `in ${item.daysLeft}d`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-slate-500">
                                            <span className="uppercase bg-slate-100 px-1.5 py-0.5 rounded">{item.type}</span>
                                            <span>₹{item.amount.toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 text-center text-slate-500 text-sm">No upcoming alerts.</div>
                            )}
                        </div>
                    </div>
                )}
             </div>

            <button 
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-500 hover:bg-slate-100 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Progress Bar */}
      <div className="w-full bg-white border-b border-slate-200 mb-8 shadow-sm">
         <div className="max-w-4xl mx-auto flex items-center justify-between py-4 px-6 overflow-x-auto no-scrollbar">
             {[
                 { id: 1, label: 'Profile' },
                 { id: 2, label: 'Expenses' },
                 { id: 3, label: 'Reminders' },
                 { id: 4, label: 'Goals' },
                 { id: 5, label: 'Analysis' },
                 { id: 6, label: 'Plans' }
             ].map((s) => (
                 <button 
                    key={s.id} 
                    onClick={() => handleStepClick(s.id)}
                    className={`flex items-center gap-2 group transition-all shrink-0 ${
                        data.income > 0 || s.id < step ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-50'
                    }`}
                 >
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                         step === s.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                         step > s.id ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-400 border border-slate-200'
                     }`}>
                         {s.id}
                     </div>
                     <span className={`text-sm hidden sm:block font-medium ${
                        step === s.id ? 'text-slate-900' : 'text-slate-500'
                     }`}>
                         {s.label}
                     </span>
                     {s.id < 6 && <div className="w-4 h-px bg-slate-200 hidden sm:block mx-1"></div>}
                 </button>
             ))}
         </div>
      </div>

      {/* Main Content Wizard */}
      <main className="px-4 md:px-6">
        {step === 1 && (
            <StepProfile 
                data={data} 
                updateData={handleUpdateData} 
                onNext={() => setStep(2)} 
            />
        )}
        {step === 2 && (
            <StepExpenses 
                data={data} 
                updateData={handleUpdateData} 
                onNext={() => setStep(3)} 
                onBack={() => setStep(1)}
            />
        )}
        {step === 3 && (
            <StepReminders 
                data={data} 
                updateData={handleUpdateData} 
                onNext={() => setStep(4)} 
                onBack={() => setStep(2)}
            />
        )}
        {step === 4 && (
            <StepGoals 
                data={data} 
                updateData={handleUpdateData} 
                onNext={() => setStep(5)} 
                onBack={() => setStep(3)}
            />
        )}
        {step === 5 && (
            <StepTargets 
                data={data} 
                onNext={() => setStep(6)} 
                onBack={() => setStep(4)}
            />
        )}
        {step === 6 && (
            <StepPlans 
                data={data} 
                onBack={() => setStep(5)} 
            />
        )}
      </main>
      
      {/* Floating AI Agent */}
      <AiAssistant data={data} />
    </div>
  );
};

export default App;
