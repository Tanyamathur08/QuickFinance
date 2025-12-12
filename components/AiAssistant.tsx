import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { FinancialData } from '../types';
import { chatWithFinancialAgent } from '../services/geminiService';

interface AiAssistantProps {
  data: FinancialData;
}

interface Message {
  role: 'user' | 'bot';
  text: string;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: "Hi! I'm your financial guide. I can help you analyze your budget or explain investment terms. What's on your mind?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await chatWithFinancialAgent(userMsg, data);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I lost connection. Try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-lg shadow-emerald-500/30 transition-all transform hover:scale-110 flex items-center justify-center"
        >
          <Bot size={28} />
        </button>
      )}

      {isOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl w-80 sm:w-96 shadow-2xl flex flex-col h-[500px] animate-fade-in-up">
          {/* Header */}
          <div className="p-4 bg-slate-50 rounded-t-2xl border-b border-slate-200 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Bot className="text-emerald-600" size={20} />
                <h3 className="text-slate-900 font-semibold">FinGuide AI</h3>
             </div>
             <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-800">
                <X size={20} />
             </button>
          </div>

          {/* Chat Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50">
             {messages.map((m, idx) => (
               <div key={idx} className={`flex items-start gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      m.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-600'
                  }`}>
                      {m.role === 'user' ? <User size={14} /> : <Bot size={16} />}
                  </div>
                  <div className={`px-3 py-2 rounded-xl text-sm max-w-[80%] border ${
                      m.role === 'user' 
                      ? 'bg-emerald-600 text-white border-emerald-600 rounded-tr-none' 
                      : 'bg-white text-slate-800 border-slate-200 rounded-tl-none shadow-sm'
                  }`}>
                      {m.text}
                  </div>
               </div>
             ))}
             {loading && (
               <div className="flex items-center gap-2 text-slate-400 text-xs ml-10">
                   <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                   <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                   <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
               </div>
             )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-200 bg-white rounded-b-2xl">
             <div className="flex gap-2">
               <input
                 type="text"
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                 placeholder="Ask about your finances..."
                 className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
               />
               <button 
                 onClick={handleSend}
                 disabled={loading || !input.trim()}
                 className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-300 text-white p-2 rounded-lg transition-colors"
               >
                 <Send size={18} />
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiAssistant;