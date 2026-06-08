import { TrendingUp, Crosshair, Users, BookOpen, Briefcase, Code, PenTool, Edit3, Trash2 } from 'lucide-react';
import type { Task, FocusSession, UserSettings } from '../types';

interface RightPanelProps {
  tasks: Task[];
  activeTaskId: string;
  onTaskSelect: (id: string) => void;
  onTaskDelete: (id: string) => void;
  onTaskEdit: (task: Task) => void;
  focusHistory: FocusSession[];
  settings: UserSettings;
}

const ACCENT_COLORS = {
  indigo: { text: 'text-indigo-400', border: 'border-indigo-500/30', bgActive: 'bg-indigo-500/10', glow: 'shadow-[0_0_12px_rgba(99,102,241,0.2)]', bar: 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' },
  emerald: { text: 'text-emerald-400', border: 'border-emerald-500/30', bgActive: 'bg-emerald-500/10', glow: 'shadow-[0_0_12px_rgba(16,185,129,0.2)]', bar: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' },
  rose: { text: 'text-rose-400', border: 'border-rose-500/30', bgActive: 'bg-rose-500/10', glow: 'shadow-[0_0_12px_rgba(244,63,94,0.2)]', bar: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' },
  amber: { text: 'text-amber-400', border: 'border-amber-500/30', bgActive: 'bg-amber-500/10', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.2)]', bar: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' },
  violet: { text: 'text-violet-400', border: 'border-violet-500/30', bgActive: 'bg-violet-500/10', glow: 'shadow-[0_0_12px_rgba(139,92,246,0.2)]', bar: 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]' }
};

export function RightPanel({ tasks, activeTaskId, onTaskSelect, onTaskDelete, onTaskEdit, focusHistory, settings }: RightPanelProps) {
  
  const activeColor = ACCENT_COLORS[settings.accentColor] || ACCENT_COLORS.indigo;

  // Calculate today's focus time in minutes
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayMinutes = focusHistory
    .filter(session => new Date(session.completedAt) >= todayStart)
    .reduce((acc, curr) => acc + curr.duration, 0);

  const todayHrs = Math.floor(todayMinutes / 60);
  const todayMins = todayMinutes % 60;

  // Progress percentage
  const goalMinutes = settings.dailyGoal;
  const progressPercent = Math.min(Math.round((todayMinutes / goalMinutes) * 100), 100);

  const getIcon = (iconName: string) => {
    switch(iconName) {
      case 'Crosshair': return <Crosshair size={18} className="text-white" />;
      case 'Users': return <Users size={18} className="text-white" />;
      case 'BookOpen': return <BookOpen size={18} className="text-white" />;
      case 'Code': return <Code size={18} className="text-white" />;
      case 'PenTool': return <PenTool size={18} className="text-white" />;
      default: return <Briefcase size={18} className="text-white" />;
    }
  };

  return (
    <div className="w-80 h-screen border-l border-white/10 bg-white/[0.02] backdrop-blur-3xl p-6 flex flex-col gap-6 overflow-y-auto z-20 relative shadow-[-1px_0_24px_rgba(0,0,0,0.5)] select-none">
      
      {/* Today's Focus */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-400 text-xs font-bold tracking-widest uppercase">Today's Focus</h3>
          <TrendingUp size={16} className="text-white" strokeWidth={2.5} />
        </div>
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-3xl font-semibold text-white tracking-tight">{todayHrs}h {todayMins}m</span>
          <span className="text-gray-500 text-sm font-medium">/ {Math.round(goalMinutes / 60)}h goal</span>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div 
            className={`h-full ${activeColor.bar} rounded-full transition-all duration-500`}
            style={{ width: `${Math.max(progressPercent, 2)}%` }}
          ></div>
        </div>
      </div>

      {/* Quick Blocks section */}
      <div className="flex-1 flex flex-col min-h-0">
        <h3 className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-4 mt-2">Task Blocks</h3>
        
        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          {tasks.map(task => {
            const isActive = task.id === activeTaskId;
            
            return (
              <div 
                key={task.id}
                onClick={() => onTaskSelect(task.id)}
                className={`border rounded-2xl p-4 transition-all cursor-pointer shadow-[0_4px_24px_rgba(0,0,0,0.2)] group relative ${
                  isActive 
                    ? `${activeColor.bgActive} ${activeColor.border} scale-[1.02]` 
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-4 pr-12">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${
                    isActive ? 'bg-white/20 border-white/40' : 'bg-white/10 border-white/5 group-hover:bg-white/20'
                  }`}>
                    {getIcon(task.icon)}
                  </div>
                  <div>
                    <h4 className="text-white font-medium tracking-wide truncate max-w-[130px]">{task.title}</h4>
                    <p className="text-gray-400 text-xs mt-0.5">{task.duration}m Focus</p>
                  </div>
                </div>

                {/* Edit & Delete Action buttons */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-md p-1.5 rounded-lg border border-white/5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskEdit(task);
                    }}
                    title="Edit block"
                    className="p-1 hover:text-white text-gray-400 hover:bg-white/10 rounded-md transition-all"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskDelete(task.id);
                    }}
                    title="Delete block"
                    className="p-1 hover:text-red-400 text-gray-400 hover:bg-red-500/10 rounded-md transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {tasks.length === 0 && (
            <div className="text-center py-8 text-gray-500 text-sm">
              No task blocks created yet. Click "Add Task" to start.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
