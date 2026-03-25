import type { SubjectData } from '../types';
import { ChapterCard } from './ChapterCard';

interface SubjectViewProps {
  data: SubjectData;
  searchQuery?: string;
}

export function SubjectView({ data, searchQuery = '' }: SubjectViewProps) {
  const filteredChapters = data.chapters.filter(ch => 
    ch.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const grouped = filteredChapters.reduce((acc, ch) => {
    const phase = ch.phase || 'Other';
    if (!acc[phase]) acc[phase] = [];
    acc[phase].push(ch);
    return acc;
  }, {} as Record<string, typeof filteredChapters>);

  // Order phases A -> B -> C -> D
  const sortedPhases = Object.keys(grouped).sort();

  return (
    <div className="mt-8 mb-12">
      <h2 className="text-2xl font-bold mb-6 text-slate-100 flex items-center gap-3">
        {data.subject}
        <span className="text-sm font-normal text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{filteredChapters.length} Chapters</span>
      </h2>
      
      {filteredChapters.length > 0 ? (
        <div className="space-y-8">
          {sortedPhases.map(phase => (
            <div key={phase} className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest uppercase text-neon/80 border-b border-white/5 pb-2 mb-4">{phase}</h3>
              {grouped[phase].map(chapter => (
                <ChapterCard key={chapter.id} chapter={chapter} />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 glass-panel rounded-2xl border-dashed border-2 border-slate-700">
          <p className="text-slate-400">No chapters found for "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
}
