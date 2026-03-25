import { useEffect, useState } from 'react';
import { useListenLocalStorage } from '../hooks/useLocalStorage';
import { JEE_DATA } from '../data';
import { Target, Flame, Trophy, TrendingUp, Play, Pause, RotateCcw, Clock, Star, AlertCircle, Quote } from 'lucide-react';

const QUOTES = [
  "Don't stop until you're proud.",
  "Push harder than yesterday.",
  "Discipline will take you places motivation can't.",
  "Your future is created by what you do today.",
  "The pain of discipline is better than the pain of regret."
];

export function Dashboard() {
  const [timeLeft, setTimeLeft] = useState({ days: 10, hours: 0, minutes: 0, seconds: 0 });
  const [pomoTime, setPomoTime] = useState(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  useListenLocalStorage();

  useEffect(() => {
    // Exam date is April 6th. Target is April 5th, 12:00 PM to relax
    const targetDate = new Date('2026-04-05T12:00:00');
    
    const interval = setInterval(() => {
      const now = new Date();
      const difference = Math.max(0, targetDate.getTime() - now.getTime());
      
      const d = Math.floor(difference / (1000 * 60 * 60 * 24));
      const h = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const m = Math.floor((difference / 1000 / 60) % 60);
      const s = Math.floor((difference / 1000) % 60);
      
      setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let interval: any;
    if (isPomoRunning && pomoTime > 0) {
      interval = setInterval(() => {
        setPomoTime(t => t - 1);
      }, 1000);
    } else if (pomoTime === 0) {
      setIsPomoRunning(false);
    }
    return () => clearInterval(interval);
  }, [isPomoRunning, pomoTime]);

  const getStats = () => {
    let totalChapters = 0;
    let totalCompleted = 0;
    let totalRevised = 0;
    let predictedScoreRaw = 0;
    const priorityChaps: any[] = [];
    
    const subjectStats = JEE_DATA.map(sub => {
      let subCompleted = 0;
      const subTotal = sub.chapters.length * 4; // 4 years
      
      // Real JEE Weighting from Mathongo syllabus (uses strict actual given weightages)
      let subjectScoreCalculated = 0;
      
      sub.chapters.forEach(ch => {
        let yearsChecked = 0;
        ['2026', '2025', '2024', '2023'].forEach(year => {
          const val = localStorage.getItem(`prog_${ch.id}_${year}`);
          if (val && JSON.parse(val)) {
            subCompleted++;
            yearsChecked++;
          }
        });
        
        const revisedRaw = localStorage.getItem(`revised_${ch.id}`);
        const isRevised = revisedRaw ? JSON.parse(revisedRaw) : false;
        if (isRevised) totalRevised++;

        const prioRaw = localStorage.getItem(`prio_${ch.id}`);
        if (prioRaw && JSON.parse(prioRaw)) {
          priorityChaps.push({ ...ch, subject: sub.subject });
        }

        let chapterPotential = ch.weightage || 5.0; // fallback

        // Confidence calculation (0% to 100%)
        let confidence = 0;
        if (yearsChecked === 1) confidence += 0.20;
        else if (yearsChecked === 2) confidence += 0.45;
        else if (yearsChecked === 3) confidence += 0.70;
        else if (yearsChecked === 4) confidence += 0.85;
        
        if (isRevised) confidence += 0.15;
        
        subjectScoreCalculated += (chapterPotential * confidence);
      });
      
      // Cap individual subject to 100 marks maximum. (Actual exam is 30 qs -> 25 answered)
      predictedScoreRaw += Math.min(100, subjectScoreCalculated);
      
      totalChapters += subTotal;
      totalCompleted += subCompleted;
      
      return {
        name: sub.subject,
        percent: subTotal === 0 ? 0 : Math.round((subCompleted / subTotal) * 100)
      };
    });
    
    const overallCompletionPercent = totalChapters === 0 ? 0 : totalCompleted / totalChapters;
    
    return {
      overall: totalChapters === 0 ? 0 : Math.round(overallCompletionPercent * 100),
      subjects: subjectStats,
      predictedScore: Math.round(predictedScoreRaw),
      priorityChaps
    };
  };

  const stats = getStats();

  const getPendingPlannerCount = () => {
    const plannerRaw = localStorage.getItem('jee_planner');
    if (!plannerRaw) return { day: null, count: 0 };
    try {
      const planner = JSON.parse(plannerRaw);
      const pendingDay = planner.find((day: any) => day.tasks.length > 0 && day.tasks.some((t: any) => !t.completed));
      if (pendingDay) {
        return {
          day: pendingDay.dayNumber,
          count: pendingDay.tasks.filter((t: any) => !t.completed).length
        };
      }
    } catch (e) {}
    return { day: null, count: 0 };
  };

  const pendingPlanner = getPendingPlannerCount();

  const togglePomo = () => setIsPomoRunning(!isPomoRunning);
  const resetPomo = () => {
    setIsPomoRunning(false);
    setPomoTime(25 * 60);
  };

  const pomoMins = Math.floor(pomoTime / 60).toString().padStart(2, '0');
  const pomoSecs = (pomoTime % 60).toString().padStart(2, '0');

  return (
    <div className="space-y-6 mb-8">
      {pendingPlanner.day && (
        <div className="glass-panel rounded-2xl p-4 border border-red-500/30 bg-red-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
              <AlertCircle className="text-red-500" size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base">Pending Targets: Day {pendingPlanner.day}</h3>
              <p className="text-slate-400 text-xs sm:text-sm">You have {pendingPlanner.count} task{pendingPlanner.count > 1 ? 's' : ''} uncompleted in your planner for this active phase.</p>
            </div>
          </div>
        </div>
      )}

      {/* Top Row: Overall Progress & Countdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-dim rounded-full blur-[100px] pointer-events-none" />
          
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Target className="text-neon" /> Overall Progress
          </h2>
          
          <div className="flex items-end gap-4 mb-4">
            <span className="text-5xl font-black neon-text">{stats.overall}%</span>
            <span className="text-slate-400 mb-1">Total Completion</span>
          </div>
          
          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden mb-8">
            <div 
              className="h-full bg-neon transition-all duration-1000 ease-out"
              style={{ width: `${stats.overall}%` }}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.subjects.map(s => (
              <div key={s.name}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-300">{s.name}</span>
                  <span className="font-semibold text-neon">{s.percent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neon transition-all duration-1000 ease-out opacity-80"
                    style={{ width: `${s.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group hover:border-neon transition-colors">
          <div className="absolute top-[-50%] right-[-50%] w-full h-full bg-red-500/10 blur-[80px] pointer-events-none group-hover:bg-red-500/20 transition-all" />
          
          <div>
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-white">
              <Flame className="text-red-500 animate-pulse" /> Countdown
            </h2>
            <p className="text-sm text-slate-400">Time left until JEE Mains War</p>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-center mt-6">
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-slate-100">{timeLeft.days}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Days</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-slate-100">{timeLeft.hours}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Hours</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-slate-100">{timeLeft.minutes}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Mins</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-slate-100">{timeLeft.seconds}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Secs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Score Predictor */}
      <div className="glass-panel rounded-2xl p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between border-neon/30 hover:border-neon transition-all duration-300 hover:shadow-[0_0_30px_rgba(56,189,248,0.15)] group">
        <div className="absolute top-[-100%] left-[-100%] w-full h-full bg-neon/10 blur-[100px] pointer-events-none group-hover:bg-neon/20 transition-all duration-500" />
        
        <div className="mb-4 md:mb-0 w-full md:w-auto relative z-10">
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-3 text-white">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Trophy className="text-yellow-400" size={24} />
            </div>
            Predicted Score
          </h2>
          <p className="text-sm text-slate-400 ml-12">Driven by your PYQ execution & revision stats</p>
        </div>
        
        <div className="text-left md:text-right w-full md:w-auto relative z-10 md:ml-12 pl-12 md:pl-0 border-l border-slate-700 md:border-none">
          <div className="flex items-baseline md:justify-end gap-2">
            <span className="text-6xl font-black text-white drop-shadow-md">{stats.predictedScore}</span>
            <span className="text-2xl text-slate-500 font-medium">/ 300</span>
          </div>
          <p className="text-sm text-neon mt-2 uppercase tracking-widest font-bold flex items-center md:justify-end gap-2">
            <TrendingUp size={16} className="animate-bounce" /> Keep Executing
          </p>
        </div>
      </div>

      {/* Bottom Row: Priority Tasks + Pomodoro */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Priority Block */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col max-h-[300px]">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white border-b border-slate-800 pb-4">
            <Star className="text-yellow-400 fill-yellow-400" size={20} /> Today's Focus
          </h2>
          
          <div className="overflow-y-auto pr-2 space-y-3 flex-1 custom-scrollbar">
            {stats.priorityChaps.length > 0 ? (
              stats.priorityChaps.map(ch => (
                <div key={ch.id} className="bg-slate-900/40 p-3 rounded-xl border border-slate-800 flex justify-between items-center group hover:border-yellow-400/50 transition-colors">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{ch.name}</h4>
                    <p className="text-xs text-slate-500">{ch.subject}</p>
                  </div>
                  <AlertCircle size={16} className="text-yellow-500/50 group-hover:text-yellow-400 transition-colors" />
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-4">
                <Star size={32} className="mb-2 opacity-20" />
                <p className="text-sm">No weak chapters marked.</p>
                <p className="text-xs mt-1">Star a chapter in subject views to prioritize it here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Pomodoro + Quote */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-6 flex-1 flex flex-col items-center justify-center relative overflow-hidden">
            <div className={`absolute inset-0 bg-neon/5 transition-opacity duration-1000 ${isPomoRunning ? 'opacity-100' : 'opacity-0'}`} />
            
            <h2 className="text-sm text-slate-400 uppercase tracking-widest font-bold mb-4 flex items-center gap-2 relative z-10">
              <Clock size={16} /> Pomodoro Timer
            </h2>
            
            <div className="text-6xl font-mono font-bold text-white mb-6 relative z-10 tracking-widest">
              {pomoMins}:{pomoSecs}
            </div>
            
            <div className="flex gap-4 relative z-10">
              <button 
                onClick={togglePomo}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
                  isPomoRunning 
                    ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' 
                    : 'bg-neon/20 text-neon hover:bg-neon hover:text-dark-blue'
                }`}
              >
                {isPomoRunning ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start</>}
              </button>
              
              <button 
                onClick={resetPomo}
                className="p-3 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                title="Reset Timer"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>
          
          <div className="glass-panel rounded-xl p-4 flex gap-4 items-start border-l-4 border-neon/50">
            <Quote className="text-neon/50 shrink-0" size={24} />
            <p className="text-sm text-slate-300 italic">"{quote}"</p>
          </div>
        </div>
        
      </div>
    </div>
  );
}

