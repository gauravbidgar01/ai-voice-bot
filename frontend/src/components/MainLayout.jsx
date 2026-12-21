import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { MessageSquare, BrainCircuit, Settings, Menu, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { setActiveConversationId } = useAppContext();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[var(--card)] border-r border-[var(--border)] transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} flex flex-col`}>
        <div className="p-4 border-b border-[var(--border)] flex justify-between items-center">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">✨</span> Baap AI
          </h1>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <button 
            onClick={() => {
              setActiveConversationId(null);
              setSidebarOpen(false); // Close sidebar on mobile
            }}
            className="w-full flex items-center gap-3 px-3 py-3 mb-4 rounded-lg bg-[var(--primary)] text-white hover:opacity-90 transition-opacity font-medium shadow-sm"
          >
            <MessageSquare size={18} className="fill-current opacity-70" />
            + New Chat
          </button>
          <NavLink to="/" end className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--border)]'}`}>
            <MessageSquare size={20} />
            Chat
          </NavLink>
          <NavLink to="/memory" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--border)]'}`}>
            <BrainCircuit size={20} />
            Memory
          </NavLink>
        </nav>

        <div className="p-4 border-t border-[var(--border)]">
          <NavLink to="/settings" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-[var(--primary)] text-white' : 'hover:bg-[var(--border)]'}`}>
            <Settings size={20} />
            Settings
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--card)]">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="font-semibold flex items-center gap-2">
            <span className="text-xl">✨</span> Baap AI
          </h1>
          <div className="w-6" /> {/* Spacer for centering */}
        </header>

        <div className="flex-1 overflow-hidden relative bg-[var(--background)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
