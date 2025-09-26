import React, { useState } from 'react';
import { GlobeIcon } from './icons/GlobeIcon';

interface UrlInputProps {
  onScan: (url: string) => void;
  error: string | null;
  disabled: boolean;
}

const UrlInput: React.FC<UrlInputProps> = ({ onScan, error, disabled }) => {
  const [url, setUrl] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onScan(url);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Start Your Analysis</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Enter a public website URL to begin.</p>
      <form onSubmit={handleSubmit} className="w-full max-w-xl">
        <div className="flex items-center bg-white/50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-sky-500 transition-colors shadow-inner">
          <div className="pl-4 pr-3 text-slate-500">
            <GlobeIcon />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.example.com"
            className="w-full p-4 bg-transparent text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none disabled:cursor-not-allowed"
            disabled={disabled}
            required
          />
        </div>
        {error && <p className="text-rose-500 dark:text-rose-400 text-sm mt-3 text-center">{error}</p>}
        <button
          type="submit"
          disabled={disabled}
          className="w-full mt-6 bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:from-sky-600 hover:to-cyan-600 focus:outline-none focus:ring-4 focus:ring-sky-500/50 transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          {disabled ? 'Scanning...' : 'Start Scan'}
        </button>
      </form>
    </div>
  );
};

export default UrlInput;