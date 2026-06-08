import { Pause, Play, RotateCcw } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import type { Task } from '../types';

interface TimerProps {
  task: Task;
  onRunningChange: (isRunning: boolean) => void;
  onSessionComplete: (taskId: string, duration: number) => void;
  soundEnabled: boolean;
  accentColor: 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet';
}

const ACCENT_COLORS = {
  indigo: { hex: '#6366f1', rgb: '99,102,241', text: 'text-indigo-400', border: 'border-indigo-500/20', bg: 'bg-indigo-500/10' },
  emerald: { hex: '#10b981', rgb: '16,185,129', text: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/10' },
  rose: { hex: '#f43f5e', rgb: '244,63,94', text: 'text-rose-400', border: 'border-rose-500/20', bg: 'bg-rose-500/10' },
  amber: { hex: '#f59e0b', rgb: '245,158,11', text: 'text-amber-400', border: 'border-amber-500/20', bg: 'bg-amber-500/10' },
  violet: { hex: '#8b5cf6', rgb: '139,92,246', text: 'text-violet-400', border: 'border-violet-500/20', bg: 'bg-violet-500/10' }
};

export function Timer({ task, onRunningChange, onSessionComplete, soundEnabled, accentColor }: TimerProps) {
  const TOTAL_TIME = task.duration * 60; // Convert minutes to seconds
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const activeColor = ACCENT_COLORS[accentColor] || ACCENT_COLORS.indigo;

  // Audio synthesizer chime
  const playCompletionChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (!ctx) return;
      const now = ctx.currentTime;

      // Note 1 (High bell)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now); // A5
      osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.2); // E6
      gain1.gain.setValueAtTime(0.25, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.8);

      // Note 2 (Low warm bell harmony)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(554.37, now + 0.1); // C#5
      osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.3); // E5
      gain2.gain.setValueAtTime(0.0, now);
      gain2.gain.setValueAtTime(0.2, now + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.1);
      osc2.stop(now + 1.2);
    } catch (err) {
      console.error('Failed to play completion chime:', err);
    }
  }, [soundEnabled]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            onRunningChange(false);
            playCompletionChime();
            onSessionComplete(task.id, task.duration);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, task.id, task.duration, onRunningChange, onSessionComplete, playCompletionChime]);

  const toggleTimer = () => {
    const nextState = !isRunning;
    setIsRunning(nextState);
    onRunningChange(nextState);
    
    // Resume audio context if suspended (browser security policy)
    if (nextState && audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };
  
  const endSessionEarly = () => {
    const elapsedSeconds = TOTAL_TIME - timeLeft;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    
    if (elapsedMinutes >= 1) {
      onSessionComplete(task.id, elapsedMinutes);
    }
    
    setIsRunning(false);
    onRunningChange(false);
    setTimeLeft(TOTAL_TIME);
  };

  const resetTimer = () => {
    setIsRunning(false);
    onRunningChange(false);
    setTimeLeft(TOTAL_TIME);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const strokeDasharray = 1130; 
  const progress = TOTAL_TIME > 0 ? timeLeft / TOTAL_TIME : 0;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * progress);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 relative select-none">
      <div className="text-center mb-10 relative z-10 transition-all">
        <div 
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-xl text-xs font-semibold text-white mb-6 tracking-widest uppercase shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
        >
          <div 
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${isRunning ? 'animate-pulse' : 'opacity-50'}`}
            style={{ 
              backgroundColor: activeColor.hex, 
              boxShadow: isRunning ? `0 0 10px ${activeColor.hex}` : 'none'
            }}
          ></div>
          {isRunning ? 'Active Session' : 'Ready to Focus'}
        </div>
        <h2 className="text-5xl font-bold text-white mb-2 tracking-tight">{task.title}</h2>
        <p className="text-gray-400 font-medium tracking-wide">{task.duration} Minute Block</p>
      </div>

      <div className="relative w-80 h-80 flex items-center justify-center mb-12 z-10">
        <div 
          className="absolute inset-0 rounded-full blur-[60px] opacity-10 transition-all duration-500"
          style={{ backgroundColor: activeColor.hex }}
        ></div>
        
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 384 384">
          <circle cx="192" cy="192" r="172" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="4" />
          <circle 
            cx="192" cy="192" r="172" 
            fill="none" 
            stroke={activeColor.hex} 
            strokeWidth="6" 
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" 
            className="transition-all duration-1000 ease-linear"
            style={{ filter: `drop-shadow(0px 0px 8px rgba(${activeColor.rgb},0.4))` }}
          />
        </svg>
        
        <div className="text-center z-10 relative">
          <div className="text-[5.5rem] font-extralight text-white tracking-tight leading-none mb-1 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" style={{ fontFeatureSettings: '"tnum"' }}>
            {formatTime(timeLeft)}
          </div>
          <div className="text-gray-400 text-xs font-bold tracking-widest uppercase mt-2">Remaining</div>
        </div>
      </div>

      <div className="flex items-center gap-6 z-10">
        <button 
          onClick={resetTimer}
          title="Reset Session"
          className="w-14 h-14 flex items-center justify-center rounded-full bg-white/[0.03] border border-white/5 text-white hover:bg-white/10 hover:border-white/20 backdrop-blur-xl transition-all shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95"
        >
          <RotateCcw size={20} className="hover:rotate-45 transition-transform duration-300" />
        </button>
        
        <button 
          onClick={toggleTimer}
          className="px-12 py-4.5 rounded-full text-black font-bold transition-all hover:scale-105 active:scale-95 text-lg tracking-wider uppercase font-sans flex items-center gap-2"
          style={{ 
            backgroundColor: 'white', 
            boxShadow: `0 0 25px rgba(255,255,255,0.3)` 
          }}
        >
          {isRunning ? (
            <>
              <Pause size={18} className="fill-black" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play size={18} className="fill-black ml-0.5" />
              <span>Start</span>
            </>
          )}
        </button>
        
        <button 
          onClick={endSessionEarly}
          className="px-6 py-4.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 font-bold hover:bg-red-500/20 transition-all hover:scale-105 active:scale-95 text-sm tracking-wide uppercase"
        >
          End Session
        </button>
      </div>
    </div>
  );
}
