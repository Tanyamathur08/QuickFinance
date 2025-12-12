import React from 'react';
import { FinancialData } from '../types';
import { Download, Copy, Check, FileJson } from 'lucide-react';

interface JsonDownloadProps {
  data: FinancialData;
}

const JsonDownload: React.FC<JsonDownloadProps> = ({ data }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finparse_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 bg-slate-900 rounded-xl border border-slate-700 overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between px-6 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-300">
            <FileJson size={16} className="text-blue-400"/>
            <h3 className="text-sm font-medium font-mono">Raw Data</h3>
        </div>
        <div className="flex items-center gap-3">
            <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors bg-slate-700/50 hover:bg-slate-700 px-3 py-1.5 rounded-md"
            >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
            </button>
            <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-md transition-colors"
            >
            <Download size={14} />
            Download
            </button>
        </div>
      </div>
      <pre className="p-6 overflow-x-auto text-xs md:text-sm text-slate-400 font-mono leading-relaxed bg-slate-950/50 max-h-64 custom-scrollbar">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
};

export default JsonDownload;
