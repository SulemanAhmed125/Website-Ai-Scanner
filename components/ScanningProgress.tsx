import React from 'react';

const ScanningProgress: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="flex items-center justify-center space-x-2 mb-6">
        <div className="w-4 h-4 bg-sky-500 dark:bg-sky-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-4 h-4 bg-sky-500 dark:bg-sky-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-4 h-4 bg-sky-500 dark:bg-sky-400 rounded-full animate-pulse"></div>
      </div>
      <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200">Scanning Homepage...</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">Please wait while we analyze the initial page.</p>
    </div>
  );
};

export default ScanningProgress;