import { Bell, HelpCircle, X, AlertTriangle, CheckCircle, Trash2, Volume2, ShieldAlert, Award, Clock, Flame, Check, Crosshair, Users, BookOpen, Briefcase, Code, PenTool } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './Sidebar';
import { Timer } from './Timer';
import { RightPanel } from './RightPanel';
import type { Task, FocusSession, UserSettings } from '../types';

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Deep Work', duration: 90, icon: 'Crosshair' },
  { id: '2', title: 'Meetings', duration: 30, icon: 'Users' },
  { id: '3', title: 'Learning', duration: 45, icon: 'BookOpen' }
];

const DEFAULT_SETTINGS: UserSettings = {
  dailyGoal: 360, // 6 hours
  soundEnabled: true,
  accentColor: 'indigo'
};

const ACCENT_COLORS = {
  indigo: { hex: '#6366f1', rgb: '99,102,241', text: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', fill: 'fill-indigo-500' },
  emerald: { hex: '#10b981', rgb: '16,185,129', text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', fill: 'fill-emerald-500' },
  rose: { hex: '#f43f5e', rgb: '244,63,94', text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', fill: 'fill-rose-500' },
  amber: { hex: '#f59e0b', rgb: '245,158,11', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', fill: 'fill-amber-500' },
  violet: { hex: '#8b5cf6', rgb: '139,92,246', text: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20', fill: 'fill-violet-500' }
};

const AVAILABLE_ICONS = ['Crosshair', 'Users', 'BookOpen', 'Code', 'PenTool', 'Briefcase'];

export function Dashboard() {
  // Navigation View State
  const [activeView, setActiveView] = useState<'focus' | 'timeline' | 'insights' | 'settings'>('focus');

  // Core Data States
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('focus_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [activeTaskId, setActiveTaskId] = useState<string>(() => {
    return tasks.length > 0 ? tasks[0].id : '';
  });

  const [focusHistory, setFocusHistory] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem('focus_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('focus_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // UI States
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [pendingWarningTaskId, setPendingWarningTaskId] = useState<string | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<string>('Briefcase');
  const [clearHistoryConfirm, setClearHistoryConfirm] = useState(false);
  const [resetAppConfirm, setResetAppConfirm] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('focus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('focus_history', JSON.stringify(focusHistory));
  }, [focusHistory]);

  useEffect(() => {
    localStorage.setItem('focus_settings', JSON.stringify(settings));
  }, [settings]);

  const activeTask = tasks.find(t => t.id === activeTaskId) || tasks[0];
  const activeColor = ACCENT_COLORS[settings.accentColor] || ACCENT_COLORS.indigo;

  // Handle Switch View cleanly (ends timer if user confirms switching or prompts confirmation)
  const handleViewChange = (view: 'focus' | 'timeline' | 'insights' | 'settings') => {
    if (isTimerRunning && view !== 'focus') {
      const confirmEnd = window.confirm("You have an active timer running! Moving to another page will pause your timer. Proceed?");
      if (!confirmEnd) return;
      setIsTimerRunning(false);
    }
    setActiveView(view);
  };

  const handleTaskSelect = (id: string) => {
    if (id === activeTaskId) return;
    if (isTimerRunning) {
      setPendingWarningTaskId(id);
    } else {
      setActiveTaskId(id);
    }
  };

  const confirmSwitch = () => {
    if (pendingWarningTaskId) {
      setActiveTaskId(pendingWarningTaskId);
      setPendingWarningTaskId(null);
    }
  };

  const cancelSwitch = () => {
    setPendingWarningTaskId(null);
  };

  // Add Task Block
  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const duration = parseInt(formData.get('duration') as string, 10);
    
    if (title && duration) {
      const newTask: Task = {
        id: Date.now().toString(),
        title,
        duration,
        icon: selectedIcon
      };
      setTasks(prev => [...prev, newTask]);
      if (tasks.length === 0) {
        setActiveTaskId(newTask.id);
      }
      setIsAddModalOpen(false);
      setSelectedIcon('Briefcase'); // Reset
    }
  };

  // Edit Task Block
  const handleEditTaskSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTask) return;
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const duration = parseInt(formData.get('duration') as string, 10);

    if (title && duration) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, title, duration, icon: selectedIcon } : t));
      setEditingTask(null);
      setSelectedIcon('Briefcase');
    }
  };

  // Delete Task Block
  const handleTaskDelete = (id: string) => {
    if (id === activeTaskId && isTimerRunning) {
      alert("Cannot delete the active task block while its timer is running!");
      return;
    }
    
    const confirmDelete = window.confirm("Are you sure you want to delete this focus block?");
    if (!confirmDelete) return;

    setTasks(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (id === activeTaskId && filtered.length > 0) {
        setActiveTaskId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Log completed session
  const handleSessionComplete = useCallback((taskId: string, duration: number) => {
    const t = tasks.find(task => task.id === taskId);
    if (!t) return;
    
    const newSession: FocusSession = {
      id: Date.now().toString(),
      taskId,
      taskTitle: t.title,
      duration,
      completedAt: new Date().toISOString()
    };
    setFocusHistory(prev => [newSession, ...prev]);
  }, [tasks]);

  // Delete individual session log
  const handleSessionDelete = (id: string) => {
    setFocusHistory(prev => prev.filter(s => s.id !== id));
  };

  const getIcon = (iconName: string, size = 18, colorClass = "text-white") => {
    switch(iconName) {
      case 'Crosshair': return <Crosshair size={size} className={colorClass} />;
      case 'Users': return <Users size={size} className={colorClass} />;
      case 'BookOpen': return <BookOpen size={size} className={colorClass} />;
      case 'Code': return <Code size={size} className={colorClass} />;
      case 'PenTool': return <PenTool size={size} className={colorClass} />;
      default: return <Briefcase size={size} className={colorClass} />;
    }
  };

  // Helper: Format date/time nicely
  const formatSessionTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    
    const isToday = date.toDateString() === now.toDateString();
    
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    if (isToday) {
      return `Today, ${timeStr}`;
    } else if (isYesterday) {
      return `Yesterday, ${timeStr}`;
    } else {
      return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
    }
  };

  // Insights computations
  const getFocusStreak = (history: FocusSession[]) => {
    if (history.length === 0) return 0;
    const dates = Array.from(new Set(history.map(s => s.completedAt.split('T')[0]))).sort();
    if (dates.length === 0) return 0;
    
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const lastDate = dates[dates.length - 1];
    if (lastDate !== todayStr && lastDate !== yesterdayStr) {
      return 0;
    }
    
    let streak = 0;
    const currentCheckDate = new Date(lastDate);
    
    while (true) {
      const checkStr = currentCheckDate.toISOString().split('T')[0];
      if (dates.includes(checkStr)) {
        streak++;
        currentCheckDate.setDate(currentCheckDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden relative font-sans selection:bg-white/30 selection:text-white">
      
      {/* Decorative Glowing Elements */}
      <div 
        className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] blur-[160px] rounded-full pointer-events-none opacity-20 transition-all duration-1000"
        style={{ backgroundColor: activeColor.hex }}
      ></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-white/[0.01] blur-[150px] rounded-full pointer-events-none"></div>

      <Sidebar 
        currentView={activeView}
        onViewChange={handleViewChange}
        onAddTask={() => {
          setSelectedIcon('Briefcase');
          setIsAddModalOpen(true);
        }}
        accentColor={settings.accentColor}
      />
      
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        
        {/* Top Header */}
        <header className="h-24 border-b border-white/10 flex items-center justify-between px-10 bg-white/[0.01] backdrop-blur-[40px] z-20 shadow-[0_4px_30px_rgba(0,0,0,0.3)] select-none">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight capitalize text-white">
              {activeView === 'focus' ? 'Focus Session' : `${activeView}`}
            </h2>
          </div>
          
          <div className="flex items-center gap-5">
            <button className="text-gray-400 hover:text-white transition-colors bg-white/[0.03] p-3 border border-white/5 rounded-full hover:bg-white/[0.08] hover:border-white/20 backdrop-blur-md">
              <Bell size={18} />
            </button>
            <button className="text-gray-400 hover:text-white transition-colors bg-white/[0.03] p-3 border border-white/5 rounded-full hover:bg-white/[0.08] hover:border-white/20 backdrop-blur-md">
              <HelpCircle size={18} />
            </button>
            <button className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wider hover:opacity-90 transition-all text-black flex items-center gap-1.5`} style={{ backgroundColor: activeColor.hex, boxShadow: `0 0 12px rgba(${activeColor.rgb}, 0.3)` }}>
              <Award size={14} className="fill-black" />
              <span>PRO ACTIVE</span>
            </button>
            <div className="w-10 h-10 rounded-full bg-black overflow-hidden border border-white/20 shadow-inner cursor-pointer hover:border-white/50 transition-colors">
              <img src="https://ui-avatars.com/api/?name=Self&background=0a0a0a&color=ffffff&bold=true" alt="User" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        {/* Content Pane */}
        <main className="flex-1 flex overflow-hidden relative">
          
          {/* View 1: FOCUS (Timer + Right panel) */}
          {activeView === 'focus' && (
            <>
              {activeTask ? (
                <Timer 
                  key={activeTask.id}
                  task={activeTask} 
                  onRunningChange={setIsTimerRunning} 
                  onSessionComplete={handleSessionComplete}
                  soundEnabled={settings.soundEnabled}
                  accentColor={settings.accentColor}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
                  <AlertTriangle size={48} className="text-gray-600 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Task Blocks Available</h3>
                  <p className="max-w-xs text-sm">Please create a task block using the "Add Task" button in the sidebar.</p>
                </div>
              )}
              <RightPanel 
                tasks={tasks}
                activeTaskId={activeTaskId}
                onTaskSelect={handleTaskSelect}
                onTaskDelete={handleTaskDelete}
                onTaskEdit={(task) => {
                  setSelectedIcon(task.icon);
                  setEditingTask(task);
                }}
                focusHistory={focusHistory}
                settings={settings}
              />
            </>
          )}

          {/* View 2: TIMELINE */}
          {activeView === 'timeline' && (
            <div className="flex-1 overflow-y-auto p-10 max-w-4xl mx-auto w-full select-none">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-3xl font-extrabold tracking-tight">Focus Log</h3>
                  <p className="text-gray-400 text-sm mt-1">Chronological history of completed focus blocks</p>
                </div>
                {focusHistory.length > 0 && (
                  <button 
                    onClick={() => setClearHistoryConfirm(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-red-500/30 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 text-xs font-semibold tracking-wide transition-all"
                  >
                    <Trash2 size={14} />
                    <span>Clear Logs</span>
                  </button>
                )}
              </div>

              {focusHistory.length > 0 ? (
                <div className="space-y-4">
                  {focusHistory.map(session => (
                    <div 
                      key={session.id}
                      className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all shadow-[0_4px_24px_rgba(0,0,0,0.1)]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                          {getIcon(tasks.find(t => t.id === session.taskId)?.icon || 'Briefcase', 20, activeColor.text)}
                        </div>
                        <div>
                          <h4 className="text-white font-semibold text-lg">{session.taskTitle}</h4>
                          <span className="text-gray-500 text-xs mt-1 block">{formatSessionTime(session.completedAt)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <span className="text-white font-bold text-lg">{session.duration}m</span>
                          <span className="text-gray-500 text-xs block">focused</span>
                        </div>
                        <button
                          onClick={() => handleSessionDelete(session.id)}
                          title="Delete log entry"
                          className="p-2 bg-white/5 rounded-lg border border-transparent hover:border-red-500/30 hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl bg-white/[0.01]">
                  <CheckCircle size={48} className="text-gray-600 mx-auto mb-4" />
                  <h4 className="text-white font-bold text-lg mb-1">Clean Slate</h4>
                  <p className="text-gray-400 text-sm max-w-xs mx-auto">Your completed focus sessions will appear here once you finish timers.</p>
                </div>
              )}
            </div>
          )}

          {/* View 3: INSIGHTS */}
          {activeView === 'insights' && (() => {
            const totalMins = focusHistory.reduce((sum, s) => sum + s.duration, 0);
            const totalHours = (totalMins / 60).toFixed(1);
            const streak = getFocusStreak(focusHistory);

            const last7Days = Array.from({ length: 7 }).map((_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - (6 - i));
              return d;
            });

            const chartData = last7Days.map(date => {
              const dateStr = date.toISOString().split('T')[0];
              const totalMinutes = focusHistory
                .filter(s => s.completedAt.split('T')[0] === dateStr)
                .reduce((sum, s) => sum + s.duration, 0);
              
              return {
                label: date.toLocaleDateString([], { weekday: 'short' }),
                dateStr,
                minutes: totalMinutes
              };
            });

            const maxMinutes = Math.max(...chartData.map(d => d.minutes), 60);

            // Task breakdown
            const taskTotals: Record<string, { title: string; minutes: number; icon: string }> = {};
            focusHistory.forEach(session => {
              const t = tasks.find(x => x.id === session.taskId);
              if (!taskTotals[session.taskId]) {
                taskTotals[session.taskId] = {
                  title: session.taskTitle,
                  minutes: 0,
                  icon: t?.icon || 'Briefcase'
                };
              }
              taskTotals[session.taskId].minutes += session.duration;
            });
            const breakdownData = Object.values(taskTotals).sort((a, b) => b.minutes - a.minutes);

            return (
              <div className="flex-1 overflow-y-auto p-10 max-w-4xl mx-auto w-full select-none">
                <div className="mb-8">
                  <h3 className="text-3xl font-extrabold tracking-tight">Insights</h3>
                  <p className="text-gray-400 text-sm mt-1">Key metrics and focus performance stats</p>
                </div>

                {/* Metric Cards */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between mb-3 text-gray-500">
                      <span className="text-[11px] font-bold tracking-widest uppercase">Focused Time</span>
                      <Clock size={16} />
                    </div>
                    <h4 className="text-3xl font-bold tracking-tight text-white">{totalHours}h</h4>
                    <p className="text-gray-500 text-xs mt-1">{totalMins} total mins</p>
                  </div>
                  
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between mb-3 text-gray-500">
                      <span className="text-[11px] font-bold tracking-widest uppercase">Sessions Done</span>
                      <CheckCircle size={16} />
                    </div>
                    <h4 className="text-3xl font-bold tracking-tight text-white">{focusHistory.length}</h4>
                    <p className="text-gray-500 text-xs mt-1">intervals finished</p>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between mb-3 text-gray-500">
                      <span className="text-[11px] font-bold tracking-widest uppercase">Active Streak</span>
                      <Flame size={16} className={streak > 0 ? 'text-orange-500 fill-orange-500' : ''} />
                    </div>
                    <h4 className="text-3xl font-bold tracking-tight text-white">{streak} days</h4>
                    <p className="text-gray-500 text-xs mt-1">consecutive days</p>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between mb-3 text-gray-500">
                      <span className="text-[11px] font-bold tracking-widest uppercase">Avg Session</span>
                      <Clock size={16} />
                    </div>
                    <h4 className="text-3xl font-bold tracking-tight text-white">
                      {focusHistory.length > 0 ? Math.round(totalMins / focusHistory.length) : 0}m
                    </h4>
                    <p className="text-gray-500 text-xs mt-1">minutes per block</p>
                  </div>
                </div>

                {/* SVG Chart Row */}
                <div className="grid grid-cols-3 gap-6 mb-8">
                  <div className="col-span-2 bg-white/[0.02] border border-white/5 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                    <h4 className="text-sm font-bold tracking-wider text-gray-400 uppercase mb-6">Weekly Activity (Mins)</h4>
                    
                    <svg className="w-full h-48" viewBox="0 0 500 200">
                      {/* Horizontal gridlines */}
                      <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.03)" strokeDasharray="4 4" />
                      <line x1="40" y1="80" x2="480" y2="80" stroke="rgba(255,255,255,0.03)" strokeDasharray="4 4" />
                      <line x1="40" y1="140" x2="480" y2="140" stroke="rgba(255,255,255,0.03)" strokeDasharray="4 4" />
                      
                      {chartData.map((d, index) => {
                        const barWidth = 32;
                        const spacing = (500 - 80) / 7;
                        const x = 40 + index * spacing + (spacing - barWidth) / 2;
                        const barHeight = (d.minutes / maxMinutes) * 130;
                        const y = 160 - barHeight;
                        const isToday = d.dateStr === new Date().toISOString().split('T')[0];

                        return (
                          <g key={d.dateStr} className="group cursor-pointer">
                            <title>{d.minutes} minutes focused</title>
                            {d.minutes > 0 && (
                              <rect 
                                x={x - 2} y={y - 2} 
                                width={barWidth + 4} height={barHeight + 4} 
                                rx={8} 
                                fill={isToday ? activeColor.hex : 'rgba(255,255,255,0.1)'}
                                opacity="0.1"
                                className="blur-sm group-hover:opacity-30 transition-opacity duration-300"
                              />
                            )}
                            <rect 
                              x={x} y={y} 
                              width={barWidth} height={Math.max(barHeight, 4)} 
                              rx={6} 
                              fill={isToday ? activeColor.hex : 'rgba(255,255,255,0.1)'} 
                              className="transition-all duration-500 ease-out group-hover:fill-white/30"
                              style={isToday ? { filter: `drop-shadow(0 0 6px rgba(${activeColor.rgb}, 0.5))` } : {}}
                            />
                            <text 
                              x={x + barWidth / 2} 
                              y={y - 8} 
                              textAnchor="middle" 
                              className={`text-[10px] font-bold fill-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${isToday ? activeColor.text : ''}`}
                            >
                              {d.minutes}m
                            </text>
                            <text 
                              x={x + barWidth / 2} 
                              y="185" 
                              textAnchor="middle" 
                              className={`text-xs font-semibold ${isToday ? `${activeColor.text} font-bold` : 'fill-gray-500'}`}
                            >
                              {d.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.1)] flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold tracking-wider text-gray-400 uppercase mb-4">Goal Progress</h4>
                      <p className="text-gray-500 text-xs leading-relaxed">Today's focused time vs your set daily goal</p>
                    </div>

                    {(() => {
                      const todayStart = new Date();
                      todayStart.setHours(0, 0, 0, 0);
                      const todayMinutes = focusHistory
                        .filter(s => new Date(s.completedAt) >= todayStart)
                        .reduce((sum, s) => sum + s.duration, 0);

                      const goalMinutes = settings.dailyGoal;
                      const percent = Math.min(Math.round((todayMinutes / goalMinutes) * 100), 100);
                      
                      const radius = 60;
                      const circum = 2 * Math.PI * radius;
                      const offset = circum - (percent / 100) * circum;

                      return (
                        <div className="flex flex-col items-center justify-center my-4">
                          <div className="relative w-36 h-36 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90">
                              <circle cx="72" cy="72" r={radius} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                              <circle 
                                cx="72" cy="72" r={radius} 
                                fill="none" 
                                stroke={activeColor.hex} 
                                strokeWidth="8" 
                                strokeDasharray={circum} 
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-out"
                                style={{ filter: `drop-shadow(0px 0px 6px rgba(${activeColor.rgb},0.4))` }}
                              />
                            </svg>
                            <div className="absolute text-center">
                              <span className="text-2xl font-extrabold text-white leading-none">{percent}%</span>
                              <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider mt-1">Done</span>
                            </div>
                          </div>
                          <span className="text-gray-400 text-xs font-semibold mt-2">{todayMinutes}m of {goalMinutes}m goal</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.1)]">
                  <h4 className="text-sm font-bold tracking-wider text-gray-400 uppercase mb-5">Blocks Breakdown</h4>
                  
                  {breakdownData.length > 0 ? (
                    <div className="space-y-4">
                      {breakdownData.map(item => {
                        const percent = totalMins > 0 ? Math.round((item.minutes / totalMins) * 100) : 0;
                        return (
                          <div key={item.title} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                  {getIcon(item.icon, 14, activeColor.text)}
                                </div>
                                <span className="font-semibold text-white">{item.title}</span>
                              </div>
                              <div className="flex items-baseline gap-2">
                                <span className="font-bold text-white">{item.minutes}m</span>
                                <span className="text-gray-500 text-xs">({percent}%)</span>
                              </div>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-white/20 rounded-full" style={{ width: `${percent}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500 text-sm">
                      No block stats recorded. Complete focus blocks to view details.
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* View 4: SETTINGS */}
          {activeView === 'settings' && (
            <div className="flex-1 overflow-y-auto p-10 max-w-2xl mx-auto w-full select-none">
              <div className="mb-8">
                <h3 className="text-3xl font-extrabold tracking-tight">Settings</h3>
                <p className="text-gray-400 text-sm mt-1">Configure your productivity workspace defaults</p>
              </div>

              <div className="space-y-6">
                
                {/* Daily Goal Setting */}
                <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 shadow-md">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-white">Daily Focus Goal</h4>
                      <p className="text-gray-500 text-xs mt-0.5">Define your daily goal in focus hours</p>
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight" style={{ color: activeColor.hex }}>
                      {(settings.dailyGoal / 60).toFixed(1)}h
                    </span>
                  </div>
                  
                  <input 
                    type="range"
                    min="60"
                    max="720"
                    step="30"
                    value={settings.dailyGoal}
                    onChange={(e) => setSettings(prev => ({ ...prev, dailyGoal: parseInt(e.target.value, 10) }))}
                    className="w-full accent-white bg-white/10 rounded-full cursor-pointer h-2"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-bold tracking-widest mt-2 uppercase">
                    <span>1 Hour</span>
                    <span>12 Hours</span>
                  </div>
                </div>

                {/* Sound Settings */}
                <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 shadow-md flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-bold text-white">Session Audio Cues</h4>
                    <p className="text-gray-500 text-xs mt-0.5">Play a notification chime when a focus timer finishes</p>
                  </div>
                  
                  <button 
                    onClick={() => setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
                    className={`w-14 h-8 rounded-full p-1 transition-all duration-300 relative ${settings.soundEnabled ? 'bg-white' : 'bg-white/10'}`}
                  >
                    <div 
                      className={`w-6 h-6 rounded-full transition-transform duration-300 shadow-md flex items-center justify-center ${
                        settings.soundEnabled ? 'translate-x-6 bg-black' : 'translate-x-0 bg-white/50'
                      }`}
                    >
                      {settings.soundEnabled && <Volume2 size={12} className="text-white" />}
                    </div>
                  </button>
                </div>

                {/* Theme Accents */}
                <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 shadow-md">
                  <h4 className="text-lg font-bold text-white mb-1">Color Theme Accent</h4>
                  <p className="text-gray-500 text-xs mb-4">Choose a highlight color for indicators and buttons</p>
                  
                  <div className="flex gap-4">
                    {(Object.keys(ACCENT_COLORS) as Array<keyof typeof ACCENT_COLORS>).map(colorKey => {
                      const config = ACCENT_COLORS[colorKey];
                      const isSelected = settings.accentColor === colorKey;

                      return (
                        <button
                          key={colorKey}
                          onClick={() => setSettings(prev => ({ ...prev, accentColor: colorKey }))}
                          className="flex flex-col items-center gap-2 group focus:outline-none"
                        >
                          <div 
                            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
                              isSelected ? 'border-white scale-110' : 'border-transparent hover:scale-105'
                            }`}
                            style={{ 
                              backgroundColor: config.hex,
                              boxShadow: isSelected ? `0 0 15px ${config.hex}` : 'none'
                            }}
                          >
                            {isSelected && <Check size={16} className="text-black stroke-[3]" />}
                          </div>
                          <span className={`text-[10px] uppercase tracking-wider font-bold transition-colors ${
                            isSelected ? 'text-white' : 'text-gray-500 group-hover:text-white'
                          }`}>
                            {colorKey}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Maintenance Section */}
                <div className="p-6 rounded-3xl bg-white/[0.02] border border-red-500/10 hover:border-red-500/20 transition-all shadow-md">
                  <h4 className="text-lg font-bold text-red-400 mb-1 flex items-center gap-2">
                    <ShieldAlert size={18} />
                    <span>Danger Zone</span>
                  </h4>
                  <p className="text-gray-500 text-xs mb-4">Permanently clear all data and restore factory settings</p>
                  
                  <button 
                    onClick={() => setResetAppConfirm(true)}
                    className="px-5 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 font-semibold text-xs tracking-wide rounded-xl hover:bg-red-500/20 transition-all"
                  >
                    Reset Workspace
                  </button>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* 
        ====================================================
        MODAL: CONFIRM TASK SWITCH (Prevents Multitasking)
        ====================================================
      */}
      {pendingWarningTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-md w-full border-t-white/20">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                <AlertTriangle size={28} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-center text-white mb-3 tracking-tight">Active Session in Progress</h3>
            <p className="text-gray-400 text-center mb-8 text-sm leading-relaxed">
              You are currently focusing on <strong className="text-white">"{activeTask?.title}"</strong>. Switching task blocks will interrupt your current active focus session. Are you sure?
            </p>
            <div className="flex gap-4">
              <button 
                onClick={cancelSwitch}
                className="flex-1 py-3 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-white font-semibold transition-all"
              >
                Keep Focusing
              </button>
              <button 
                onClick={confirmSwitch}
                className="flex-1 py-3 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                Interrupt & Switch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        ====================================================
        MODAL: ADD NEW TASK BLOCK
        ====================================================
      */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm w-full relative">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-2xl font-bold text-white mb-6 tracking-tight">New Focus Block</h3>
            
            <form onSubmit={handleAddTask} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Block Name</label>
                <input 
                  name="title"
                  type="text" 
                  required
                  autoFocus
                  placeholder="e.g. Write Newsletter"
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-white/40 transition-colors placeholder:text-gray-600 text-sm"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Duration (Minutes)</label>
                <input 
                  name="duration"
                  type="number" 
                  required
                  min="1"
                  max="180"
                  defaultValue="25"
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-white/40 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Block Icon</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVAILABLE_ICONS.map(icon => {
                    const isIconSelected = selectedIcon === icon;
                    return (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setSelectedIcon(icon)}
                        className={`p-2 rounded-xl flex items-center justify-center border transition-all ${
                          isIconSelected ? `${activeColor.bg} ${activeColor.border} text-white` : 'bg-transparent border-white/5 text-gray-500 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {getIcon(icon, 16, isIconSelected ? activeColor.text : 'text-gray-400')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  className="w-full py-3 rounded-xl bg-white text-black font-bold tracking-wide hover:bg-gray-200 transition-all active:scale-98"
                >
                  Create Task Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 
        ====================================================
        MODAL: EDIT TASK BLOCK
        ====================================================
      */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm w-full relative">
            <button 
              onClick={() => setEditingTask(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-2xl font-bold text-white mb-6 tracking-tight">Edit Focus Block</h3>
            
            <form onSubmit={handleEditTaskSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Block Name</label>
                <input 
                  name="title"
                  type="text" 
                  required
                  defaultValue={editingTask.title}
                  placeholder="e.g. Write Newsletter"
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-white/40 transition-colors placeholder:text-gray-600 text-sm"
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Duration (Minutes)</label>
                <input 
                  name="duration"
                  type="number" 
                  required
                  min="1"
                  max="180"
                  defaultValue={editingTask.duration}
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-white/40 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-2">Block Icon</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVAILABLE_ICONS.map(icon => {
                    const isIconSelected = selectedIcon === icon;
                    return (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setSelectedIcon(icon)}
                        className={`p-2 rounded-xl flex items-center justify-center border transition-all ${
                          isIconSelected ? `${activeColor.bg} ${activeColor.border} text-white` : 'bg-transparent border-white/5 text-gray-500 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {getIcon(icon, 16, isIconSelected ? activeColor.text : 'text-gray-400')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="flex-1 py-3 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-white font-semibold transition-all text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-all text-sm active:scale-98"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 
        ====================================================
        MODAL: CONFIRM CLEAR HISTORY
        ====================================================
      */}
      {clearHistoryConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm w-full">
            <h3 className="text-xl font-bold text-white mb-2 tracking-tight">Clear Focus Logs</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              This will permanently delete your completed focus sessions history. This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setClearHistoryConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-white font-semibold transition-all text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setFocusHistory([]);
                  setClearHistoryConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all text-sm shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        ====================================================
        MODAL: CONFIRM RESET APP
        ====================================================
      */}
      {resetAppConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="bg-[#111] border border-red-500/20 p-8 rounded-3xl shadow-2xl max-w-sm w-full">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4 mx-auto">
              <AlertTriangle size={20} />
            </div>
            <h3 className="text-xl font-bold text-white text-center mb-2 tracking-tight">Reset Workspace?</h3>
            <p className="text-gray-400 text-center text-sm leading-relaxed mb-6">
              This resets your tasks, settings, and logs back to factory defaults. All your data will be permanently wiped.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setResetAppConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-white font-semibold transition-all text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setTasks(INITIAL_TASKS);
                  setActiveTaskId(INITIAL_TASKS[0].id);
                  setFocusHistory([]);
                  setSettings(DEFAULT_SETTINGS);
                  setResetAppConfirm(false);
                  setActiveView('focus');
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all text-sm shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
