import React from 'react';
import { useAppContext } from '../context/AppContext';

const SettingsScreen = () => {
  const { theme, setTheme, language, setLanguage } = useAppContext();

  return (
    <div className="p-6 max-w-2xl mx-auto h-full overflow-y-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <span className="text-3xl">⚙️</span> Settings
      </h2>
      
      <div className="space-y-6">
        <div className="p-4 bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-sm">
          <h3 className="font-semibold mb-3">Theme</h3>
          <div className="flex gap-3">
            {['light', 'dark', 'system'].map(t => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${theme === t ? 'bg-[var(--primary)] text-white' : 'bg-[var(--background)] hover:bg-[var(--border)]'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-sm">
          <h3 className="font-semibold mb-3">Preferred Language</h3>
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
          >
            <option value="auto">Auto Detect</option>
            <option value="mr">Marathi</option>
            <option value="hi">Hindi</option>
            <option value="en">English</option>
          </select>
        </div>

      </div>
    </div>
  );
};

export default SettingsScreen;
