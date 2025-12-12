import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, X, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { parseBudgetFromImage } from '../services/geminiService';
import { FinancialData } from '../types';

interface SmartScannerProps {
  onScanComplete: (data: Partial<FinancialData>) => void;
  onClose: () => void;
}

const SmartScanner: React.FC<SmartScannerProps> = ({ onScanComplete, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image too large. Please use an image under 5MB.");
      return;
    }

    // Create preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setError(null);

    // Process immediately
    processImage(file);
  };

  const processImage = async (file: File) => {
    setIsProcessing(true);
    try {
      const base64 = await fileToBase64(file);
      // Strip header
      const base64Data = base64.split(',')[1];
      const mimeType = file.type;

      const parsedData = await parseBudgetFromImage(base64Data, mimeType);
      
      // Artificial delay for UX perception of "analysis" if it's too fast
      await new Promise(r => setTimeout(r, 1500));
      
      onScanComplete(parsedData);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Ensure text is legible.");
      setIsProcessing(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-1 bg-white/50 rounded-full hover:bg-white text-slate-500 transition-colors"
        >
            <X size={20} />
        </button>

        <div className="p-6 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                {isProcessing ? (
                    <Loader2 size={32} className="text-blue-500 animate-spin" />
                ) : (
                    <Camera size={32} className="text-blue-500" />
                )}
            </div>
            
            <h2 className="text-xl font-bold text-slate-900 mb-2">Smart Budget Scanner</h2>
            <p className="text-slate-500 text-sm mb-6">
                Upload a photo of your handwritten budget, notepad, or spreadsheet. AI will extract the details.
            </p>

            {error && (
                <div className="bg-red-50 text-red-500 text-sm p-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            {!isProcessing && !preview && (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 rounded-xl p-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
                >
                    <Upload size={32} className="mx-auto text-slate-400 group-hover:text-blue-500 mb-2 transition-colors" />
                    <span className="text-sm font-medium text-slate-600 group-hover:text-blue-600">Click to Upload Image</span>
                </div>
            )}

            {preview && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 mb-4">
                    <img src={preview} alt="Budget Preview" className="w-full h-48 object-cover opacity-80" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        {isProcessing ? (
                            <div className="bg-white/90 px-4 py-2 rounded-full text-sm font-semibold text-blue-600 flex items-center gap-2 shadow-lg">
                                <Loader2 size={16} className="animate-spin" /> Analyzing...
                            </div>
                        ) : (
                             <div className="bg-emerald-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 shadow-lg animate-bounce">
                                <CheckCircle size={16} /> Complete!
                            </div>
                        )}
                    </div>
                </div>
            )}

            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileSelect} 
            />
            
            <div className="mt-6 text-xs text-slate-400 flex items-center justify-center gap-1">
                <ImageIcon size={12} /> Supports JPG, PNG, WEBP
            </div>
        </div>
      </div>
    </div>
  );
};

export default SmartScanner;