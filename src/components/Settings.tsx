import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Settings as SettingsIcon, Plus, Trash2, Tv } from 'lucide-react';

export function Settings() {
  const [channels, setChannels] = useLocalStorage('jee_channels', [
    { id: '1', name: 'DexterChem', urlBase: 'https://www.youtube.com/results?search_query=dexterchem+', isPrimary: true },
    { id: '2', name: 'Eduniti', urlBase: 'https://www.youtube.com/results?search_query=eduniti+', isPrimary: false }
  ]);
  
  const [newChannel, setNewChannel] = useState({ name: '', urlBase: '' });
  const [isOpen, setIsOpen] = useState(false);

  const addChannel = () => {
    if (newChannel.name && newChannel.urlBase) {
      setChannels([
        ...channels, 
        { ...newChannel, id: Date.now().toString(), isPrimary: channels.length === 0 }
      ]);
      setNewChannel({ name: '', urlBase: '' });
    }
  };

  const removeChannel = (id: string) => {
    const updated = channels.filter((c: any) => c.id !== id);
    if (updated.length > 0 && !updated.find((c: any) => c.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setChannels(updated);
  };

  const setPrimary = (id: string) => {
    setChannels(channels.map((c: any) => ({
      ...c,
      isPrimary: c.id === id
    })));
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 rounded-full bg-neon text-dark-blue shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-110 transition-transform z-50"
      >
        <SettingsIcon size={24} />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-lg rounded-2xl p-6 border-neon/30">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2"><SettingsIcon className="text-neon" /> Settings</h2>
          <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">Close</button>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Tv className="text-red-500" /> YouTube Channels
          </h3>
          
          <div className="space-y-3 mb-6">
            {channels.map((channel: any) => (
              <div key={channel.id} className="flex gap-4 items-center bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-200">{channel.name}</span>
                    {channel.isPrimary && <span className="text-[10px] bg-neon/20 text-neon px-2 py-0.5 rounded-full uppercase tracking-wider">Primary</span>}
                  </div>
                  <div className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-[300px] mt-1">{channel.urlBase}</div>
                </div>
                
                <div className="flex gap-2">
                  {!channel.isPrimary && (
                    <button 
                      onClick={() => setPrimary(channel.id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                    >
                      Make Primary
                    </button>
                  )}
                  <button 
                    onClick={() => removeChannel(channel.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 space-y-3">
            <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">Add New Channel</h4>
            <input 
              type="text" 
              placeholder="Channel Name (e.g., Physics Wallah)" 
              value={newChannel.name}
              onChange={e => setNewChannel({...newChannel, name: e.target.value})}
              className="w-full bg-slate-800 border-none rounded-lg px-4 py-2 text-slate-200 outline-none focus:ring-1 focus:ring-neon"
            />
            <input 
              type="text" 
              placeholder="Search URL Base (e.g., https://youtube.com/results?search_query=)" 
              value={newChannel.urlBase}
              onChange={e => setNewChannel({...newChannel, urlBase: e.target.value})}
              className="w-full bg-slate-800 border-none rounded-lg px-4 py-2 text-slate-200 outline-none focus:ring-1 focus:ring-neon text-sm"
            />
            <button 
              onClick={addChannel}
              disabled={!newChannel.name || !newChannel.urlBase}
              className="w-full mt-2 bg-neon/20 text-neon font-medium py-2 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-neon hover:text-dark-blue transition-colors"
            >
              <Plus size={18} /> Add Channel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
