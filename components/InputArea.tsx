import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles } from 'lucide-react';

interface InputAreaProps {
  onAnalyze: (text: string) => void;
  isAnalyzing: boolean;
}

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

const InputArea: React.FC<InputAreaProps> = ({ onAnalyze, isAnalyzing }) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
           setInputText(prev => prev + ' ' + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
          // If we want it to stop automatically when silence is detected, we can leave this.
          // Or we can manually manage state. For now, let's keep manual toggle as primary control.
          if (isListening) {
             // recognitionRef.current.start(); // Auto-restart if we want continuous listening
          }
      };
    }
  }, [isListening]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleAnalyze = () => {
    if (!inputText.trim()) return;
    onAnalyze(inputText);
  };

  const loadExample = () => {
    setInputText("I get salary ₹50,000 on the 5th. Rent ₹12,000 on 12th. Car EMI ₹6,000 on 20th. SIP ₹2,000 monthly. I want emergency fund 3 months and to save 10%.");
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-8 animate-fade-in-up">
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
        <div className="relative bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl">
          <label className="block text-slate-400 text-sm font-medium mb-2">
            Describe your finances
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g., 'I earn 80k on the 1st. Rent is 25k on the 5th...'"
            className="w-full bg-slate-900 text-slate-100 p-4 rounded-lg border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all resize-none h-32"
          />
          
          <div className="flex items-center justify-between mt-4">
             <button
              onClick={loadExample}
              className="text-xs text-slate-500 hover:text-emerald-400 transition-colors"
            >
              Try example
            </button>

            <div className="flex gap-3">
              <button
                onClick={toggleListening}
                className={`p-3 rounded-full transition-all duration-300 ${
                  isListening 
                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 animate-pulse' 
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
                title="Voice Input"
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
              
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !inputText.trim()}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg font-semibold transition-all transform active:scale-95 ${
                  isAnalyzing || !inputText.trim()
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                }`}
              >
                {isAnalyzing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Sparkles size={18} /> Analyze
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputArea;
