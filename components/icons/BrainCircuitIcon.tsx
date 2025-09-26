import React from 'react';

export const BrainCircuitIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M5 12h14" />
        <path d="M9 8h6" />
        <path d="M9 16h6" />
        <path d="M11.948 12.002l.052 -.002a3.5 3.5 0 0 1 3.5 -3.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1 -3.5 3.5a3.5 3.5 0 0 1 -3.5 -3.5" />
        <path d="M8.5 8.5a3.5 3.5 0 0 0 -3.5 3.5a3.5 3.5 0 0 0 3.5 3.5a3.5 3.5 0 0 0 3.5 -3.5a3.5 3.5 0 0 0 -3.5 -3.5" />
    </svg>
);
