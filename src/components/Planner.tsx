import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Calendar, CheckCircle, Circle, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export interface PlannerTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface PlannerDay {
  dayNumber: number;
  tasks: PlannerTask[];
}

const INITIAL_PLANNER: PlannerDay[] = Array.from({ length: 10 }, (_, i) => ({
  dayNumber: i + 1,
  tasks: []
}));

export function Planner() {
  const [planner, setPlanner] = useLocalStorage<PlannerDay[]>('jee_planner', INITIAL_PLANNER);
  const [newTaskText, setNewTaskText] = useState<{ [day: number]: string }>({});

  const addTask = (dayNumber: number) => {
    const text = newTaskText[dayNumber]?.trim();
    if (!text) return;

    const updated = planner.map(day => {
      if (day.dayNumber === dayNumber) {
        return {
          ...day,
          tasks: [...day.tasks, { id: crypto.randomUUID(), text, completed: false }]
        };
      }
      return day;
    });

    setPlanner(updated);
    setNewTaskText({ ...newTaskText, [dayNumber]: '' });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, dayNumber: number) => {
    if (e.key === 'Enter') {
      addTask(dayNumber);
    }
  };

  const toggleTask = (dayNumber: number, taskId: string) => {
    const updated = planner.map(day => {
      if (day.dayNumber === dayNumber) {
        return {
          ...day,
          tasks: day.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
        };
      }
      return day;
    });
    setPlanner(updated);
  };

  const deleteTask = (dayNumber: number, taskId: string) => {
    const updated = planner.map(day => {
      if (day.dayNumber === dayNumber) {
        return {
          ...day,
          tasks: day.tasks.filter(t => t.id !== taskId)
        };
      }
      return day;
    });
    setPlanner(updated);
  };

  return (
    <div className="mt-8 mb-12">
      <h2 className="text-2xl font-bold mb-2 text-slate-100 flex items-center gap-3">
        <Calendar className="text-neon" /> 10-Day Execution Planner
      </h2>
      <p className="text-sm text-slate-400 mb-8">
        Hardcode your targets for the final 10 days. The dashboard will notify you of pending tasks.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {planner.map((day) => {
          const completedCount = day.tasks.filter(t => t.completed).length;
          const totalCount = day.tasks.length;
          const progress = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

          return (
            <motion.div 
              key={day.dayNumber}
              className="glass-panel rounded-2xl p-5 flex flex-col"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: day.dayNumber * 0.05 }}
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="text-neon font-mono">Day {day.dayNumber}</span>
                </h3>
                <div className="text-xs font-medium text-slate-400 bg-slate-900 px-2 py-1 rounded">
                  {completedCount}/{totalCount} Done
                </div>
              </div>

              {totalCount > 0 && (
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mb-4">
                  <div 
                    className="h-full bg-neon transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}

              <div className="flex-1 overflow-y-auto space-y-2 mb-4 max-h-48 custom-scrollbar pr-2">
                {day.tasks.map(task => (
                  <div 
                    key={task.id}
                    className="flex justify-between items-start group rounded p-2 hover:bg-white/5 transition-colors gap-2"
                  >
                    <button 
                      onClick={() => toggleTask(day.dayNumber, task.id)}
                      className="mt-0.5 text-slate-400 hover:text-neon transition-colors"
                    >
                      {task.completed ? <CheckCircle size={16} className="text-neon" /> : <Circle size={16} />}
                    </button>
                    <span className={`flex-1 text-sm ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                      {task.text}
                    </span>
                    <button 
                      onClick={() => deleteTask(day.dayNumber, task.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-auto relative">
                <input 
                  type="text"
                  placeholder="Add target..."
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all pr-10"
                  value={newTaskText[day.dayNumber] || ''}
                  onChange={(e) => setNewTaskText({ ...newTaskText, [day.dayNumber]: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, day.dayNumber)}
                />
                <button 
                  onClick={() => addTask(day.dayNumber)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-neon transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
