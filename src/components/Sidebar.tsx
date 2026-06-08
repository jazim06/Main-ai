import { Plus, LayoutDashboard, CalendarDays, BarChart2, Settings, Bell, HelpCircle } from 'lucide-react';

interface SidebarProps {
  currentView: 'focus' | 'timeline' | 'insights' | 'settings';
  onViewChange: (view: 'focus' | 'timeline' | 'insights' | 'settings') => void;
  onAddTask: () => void;
  accentColor: 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet';
}

const COLOR_MAP = {
  indigo: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10 shadow-[0_0_12px_rgba(99,102,241,0.2)]',
  emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
  rose: 'text-rose-400 border-rose-500/20 bg-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
  amber: 'text-amber-400 border-amber-500/20 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
  violet: 'text-violet-400 border-violet-500/20 bg-violet-500/10 shadow-[0_0_12px_rgba(139,92,246,0.2)]',
};

export function Sidebar({ currentView, onViewChange, onAddTask, accentColor }: SidebarProps) {
  const activeClass = COLOR_MAP[accentColor] || COLOR_MAP.indigo;

  return (
    <div className="w-64 h-screen bg-white/[0.02] backdrop-blur-3xl border-r border-white/10 flex flex-col p-4 z-20 relative shadow-[1px_0_24px_rgba(0,0,0,0.5)] select-none">
      <div className="mb-8 pl-2">
        <h1 className="text-white text-2xl font-bold tracking-tight">Self</h1>
        <p className="text-gray-500 text-xs font-medium tracking-wide mt-1">Productivity Suite</p>
      </div>

      <button 
        onClick={onAddTask}
        className={`w-full bg-white text-black font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 mb-8 transition-all hover:bg-gray-200 active:scale-98`}
      >
        <Plus size={18} strokeWidth={3} />
        <span>Add Task</span>
      </button>

      <nav className="flex-1 space-y-1.5">
        <button 
          onClick={() => onViewChange('focus')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
            currentView === 'focus' 
              ? `${activeClass} text-white` 
              : 'border-transparent text-gray-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <LayoutDashboard size={18} />
          <span className="font-medium text-sm">Focus</span>
        </button>
        <button 
          onClick={() => onViewChange('timeline')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
            currentView === 'timeline' 
              ? `${activeClass} text-white` 
              : 'border-transparent text-gray-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <CalendarDays size={18} />
          <span className="font-medium text-sm">Timeline</span>
        </button>
        <button 
          onClick={() => onViewChange('insights')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
            currentView === 'insights' 
              ? `${activeClass} text-white` 
              : 'border-transparent text-gray-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <BarChart2 size={18} />
          <span className="font-medium text-sm">Insights</span>
        </button>
        <button 
          onClick={() => onViewChange('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
            currentView === 'settings' 
              ? `${activeClass} text-white` 
              : 'border-transparent text-gray-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          <Settings size={18} />
          <span className="font-medium text-sm">Settings</span>
        </button>
      </nav>

      <div className="space-y-1.5 mt-auto border-t border-white/10 pt-4">
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-gray-400 hover:text-white hover:bg-white/[0.08] rounded-xl transition-all">
          <Bell size={18} />
          <span className="font-medium text-sm">Notifications</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-gray-400 hover:text-white hover:bg-white/[0.08] rounded-xl transition-all">
          <HelpCircle size={18} />
          <span className="font-medium text-sm">Help</span>
        </a>
      </div>
    </div>
  );
}
