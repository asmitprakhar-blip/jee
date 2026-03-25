import { useState, useEffect } from 'react';
import { JEE_DATA } from './data';
import { Dashboard } from './components/Dashboard';
import { SubjectView } from './components/SubjectView';
import { Settings } from './components/Settings';
import { Planner } from './components/Planner';
import { LayoutDashboard, BookOpen, Search, Menu, X, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('last_active_tab') || 'dashboard';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('last_active_tab', activeTab);
  }, [activeTab]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'planner', label: '10-Day Planner', icon: <Calendar size={20} /> },
    ...JEE_DATA.map(d => ({
      id: d.subject.toLowerCase(),
      label: d.subject,
      icon: <BookOpen size={20} />
    }))
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-dark-blue selection:bg-neon selection:text-dark-blue">
      {/* Mobile Menu Button */}
      <button 
        className="md:hidden fixed top-4 right-4 z-50 p-2 glass-panel rounded-lg text-slate-200"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 glass-panel border-r border-y-0 border-l-0 border-glass-border transform transition-transform duration-300 ease-in-out flex flex-col
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-glass-border bg-black/20">
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            JEE <span className="neon-text font-serif italic">War Room</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1 uppercase tracking-widest font-semibold">Mission 2026</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSearchQuery('');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                activeTab === item.id 
                  ? 'bg-neon/10 text-neon shadow-[inset_2px_0_0_0_#38bdf8] border border-neon/20' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className={activeTab === item.id ? 'opacity-100' : 'opacity-70'}>
                {item.icon}
              </div>
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="p-6 border-t border-glass-border flex flex-col items-center justify-center text-center space-y-2">
          <span className="text-xs text-slate-500">Stay focused. Stay hard.</span>
          <span className="text-[10px] text-neon/30 tracking-widest font-mono uppercase">Made by Aayan Jha</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto h-full w-full">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-neon opacity-20 blur-[100px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto p-6 md:p-10 pt-20 md:pt-10 relative z-10 w-full">
          {/* Header area with Search */}
          {activeTab !== 'dashboard' && activeTab !== 'planner' && (
            <div className="mb-8 flex items-center relative">
              <Search className="absolute left-4 text-slate-500" size={20} />
              <input 
                type="text" 
                placeholder={`Search chapters in ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl glass-panel bg-slate-900/50 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon/50 border-t border-white/10 transition-shadow text-lg"
              />
            </div>
          )}

          {/* Dynamic Render */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.98, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'dashboard' ? (
                <Dashboard />
              ) : activeTab === 'planner' ? (
                <Planner />
              ) : (
                <SubjectView 
                  data={JEE_DATA.find(d => d.subject.toLowerCase() === activeTab)!} 
                  searchQuery={searchQuery} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      
      {/* Settings Modal Hook */}
      <Settings />
    </div>
  );
}
