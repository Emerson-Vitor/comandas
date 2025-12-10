import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`p-2.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95 ${
        theme === 'dark' 
          ? 'bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20' 
          : 'bg-slate-100 hover:bg-slate-200 border border-slate-200'
      }`}
      aria-label="Alternar tema"
    >
      {theme === 'dark' ? (
        <Sun size={20} className="text-yellow-400" />
      ) : (
        <Moon size={20} className="text-slate-700" />
      )}
    </button>
  );
}

