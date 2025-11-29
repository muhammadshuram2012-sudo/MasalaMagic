import React from 'react';

export const ThinkingLoader: React.FC<{ text?: string }> = ({ text = "Consulting the Master Chef..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-saffron-200 rounded-full opacity-50"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-t-saffron-600 rounded-full animate-spin"></div>
      </div>
      <p className="text-saffron-900 font-serif italic text-lg animate-pulse">{text}</p>
    </div>
  );
};