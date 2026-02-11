
import React, { useRef } from 'react';
import { FilePayload } from '../types';

interface ScannerProps {
  onFilesSelected: (files: FilePayload[]) => void;
  isProcessing: boolean;
}

const Scanner: React.FC<ScannerProps> = ({ onFilesSelected, isProcessing }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const filePromises = Array.from(files).map((file: File) => {
      return new Promise<FilePayload>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64WithHeader = event.target?.result as string;
          // Extract base64 data without the data:mime;base64, prefix
          const base64Data = base64WithHeader.split(',')[1];
          resolve({
            mimeType: file.type || 'application/pdf', // fallback to pdf if type is missing
            data: base64Data
          });
        };
        reader.readAsDataURL(file);
      });
    });

    const payloads = await Promise.all(filePromises);
    onFilesSelected(payloads);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-slate-300 text-center hover:border-emerald-400 transition-all group no-print">
      <input
        type="file"
        multiple
        accept="image/*,.pdf"
        onChange={handleFileChange}
        className="hidden"
        ref={fileInputRef}
        disabled={isProcessing}
      />
      
      <div className="max-w-xs mx-auto">
        <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${isProcessing ? 'bg-emerald-100 text-emerald-600 animate-pulse' : 'bg-slate-100 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-500'}`}>
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-2">
          {isProcessing ? "AI is Analyzing PDF/Images..." : "Upload Route Documents"}
        </h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          Select PDF files or images of the driving test routes to automatically extract the turn-by-turn sequence.
        </p>
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className={`w-full py-3 px-6 rounded-xl font-bold transition-all ${
            isProcessing 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'
          }`}
        >
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-emerald-500" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          ) : "Select Files (PDF/Images)"}
        </button>
      </div>
    </div>
  );
};

export default Scanner;
