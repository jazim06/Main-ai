export interface Task {
  id: string;
  title: string;
  duration: number; // in minutes
  icon: string;
}

export interface FocusSession {
  id: string;
  taskId: string;
  taskTitle: string;
  duration: number; // minutes focused
  completedAt: string; // ISO timestamp string
}

export interface UserSettings {
  dailyGoal: number; // in minutes
  soundEnabled: boolean;
  accentColor: 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet';
}

