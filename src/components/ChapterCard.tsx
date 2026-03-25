import { useState } from 'react';
import type { Chapter } from '../types';
import { useLocalStorage, useListenLocalStorage } from '../hooks/useLocalStorage';
import { ChevronDown, ChevronUp, Play, CheckCircle, Edit3, Star, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChapterCardProps {
  chapter: Chapter;
}

const YEARS = ['2026', '2025', '2024', '2023'];

export function ChapterCard({ chapter }: ChapterCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeYear, setActiveYear] = useState<string | null>(null);
  useListenLocalStorage();
  
  // Stored state
  const [priority, setPriority] = useLocalStorage(`prio_${chapter.id}`, chapter.priority);
  const [revised, setRevised] = useLocalStorage(`revised_${chapter.id}`, false);
  const [notes, setNotes] = useLocalStorage(`notes_${chapter.id}`, '');
  
  const [channels] = useLocalStorage('jee_channels', [
    { id: '1', name: 'DexterChem', urlBase: 'https://www.youtube.com/results?search_query=dexterchem+', isPrimary: true },
    { id: '2', name: 'Eduniti', urlBase: 'https://www.youtube.com/results?search_query=eduniti+', isPrimary: false }
  ]);

  const toggleYear = (year: string) => {
    const key = `prog_${chapter.id}_${year}`;
    const current = localStorage.getItem(key);
    const val = current ? JSON.parse(current) : false;
    localStorage.setItem(key, JSON.stringify(!val));
    window.dispatchEvent(new Event('local-storage'));
  };

  const getYearStatus = (year: string) => {
    const current = localStorage.getItem(`prog_${chapter.id}_${year}`);
    return current ? JSON.parse(current) : false;
  };

  const completedCount = YEARS.filter(y => getYearStatus(y)).length;
  const progressPercent = (completedCount / YEARS.length) * 100;

  const handleVideoClick = (yearSpecific?: string) => {
    let selectedChannel = channels.find((c: any) => c.isPrimary) || channels[0];
    
    // Specifically route Physics to Eduniti
    if (chapter.subject === 'Physics') {
      const eduniti = channels.find((c: any) => c.name.toLowerCase().includes('eduniti'));
      if (eduniti) {
        selectedChannel = eduniti;
      }
    }

    if (selectedChannel) {
      const query = yearSpecific 
        ? `${yearSpecific} ${chapter.name} PYQ` 
        : `${chapter.name} JEE PYQ`;
      window.open(`${selectedChannel.urlBase}${encodeURIComponent(query)}`, '_blank');
    }
  };

  return (
    <>
      <div className="glass-panel rounded-xl mb-4 overflow-hidden transition-all duration-300">
        <div 
          className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex items-center gap-4">
            <button 
              onClick={(e) => { e.stopPropagation(); setPriority(!priority); }}
              className={`p-1 rounded-full transition-colors ${priority ? 'text-yellow-400' : 'text-slate-500 hover:text-yellow-400/50'}`}
            >
              <Star size={20} fill={priority ? 'currentColor' : 'none'} />
            </button>
            
            <div>
              <h3 className="text-lg font-medium text-slate-100">{chapter.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neon transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400">{completedCount}/{YEARS.length}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {revised && <span className="text-xs font-semibold bg-green-500/20 text-green-400 px-2 py-1 rounded">Revised</span>}
            {isOpen ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
          </div>
        </div>

        {isOpen && (
          <div className="p-4 border-t border-glass-border bg-black/20">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {YEARS.map(year => {
                const checked = getYearStatus(year);
                return (
                  <div 
                    key={year}
                    onClick={() => setActiveYear(year)}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all hover:scale-105 ${
                      checked 
                        ? 'border-neon bg-neon/10 text-neon' 
                        : 'border-slate-700 hover:border-slate-500 text-slate-300'
                    }`}
                  >
                    <span className="font-medium">{year} PYQ</span>
                    <CheckCircle size={18} className={checked ? 'opacity-100' : 'opacity-30'} />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <button 
                onClick={() => setRevised(!revised)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                  revised ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                <CheckCircle size={16} /> Mark Revised
              </button>
              
              <button 
                onClick={() => handleVideoClick()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors cursor-pointer"
              >
                <Play size={16} /> Find Full Playlist
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2 text-slate-400 text-sm">
                <Edit3 size={14} /> <span>Notes</span>
              </div>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add quick notes or formulas here..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all"
                rows={2}
              />
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeYear && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setActiveYear(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-panel relative z-10 w-full max-w-sm rounded-2xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-neon/30"
            >
              <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-between">
                <span>{chapter.name} ({activeYear})</span>
                <button onClick={() => setActiveYear(null)} className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors">
                  <X size={20} />
                </button>
              </h3>
              <p className="text-sm text-slate-400 mb-6">Execution phase. What's the directive?</p>
              
              <div className="space-y-3">
                <button 
                  onClick={() => { toggleYear(activeYear); setActiveYear(null); }}
                  className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl border transition-all font-semibold ${
                    getYearStatus(activeYear) 
                      ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700' 
                      : 'bg-neon/10 border-neon/30 text-neon hover:bg-neon hover:text-dark-blue'
                  }`}
                >
                  <CheckCircle size={18} /> {getYearStatus(activeYear) ? 'Mark as Incomplete' : 'Mark as Completed'}
                </button>
                <button 
                  onClick={() => { handleVideoClick(activeYear); setActiveYear(null); }}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white transition-all font-semibold"
                >
                  <Play size={18} /> Find {activeYear} Video
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
