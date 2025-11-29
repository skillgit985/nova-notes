import React from 'react';
import { Note } from '../types';
import { Icons } from './Icon';

interface NoteCardProps {
  note: Note;
  onClick: (note: Note) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onClick }) => {
  const dateStr = new Date(note.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Work': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Personal': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Ideas': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Journal': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div 
      onClick={() => onClick(note)}
      className="group relative bg-slate-800 p-5 rounded-2xl cursor-pointer hover:bg-slate-750 border border-slate-700/50 hover:border-slate-600 transition-all duration-300 active:scale-95 shadow-sm hover:shadow-md animate-slide-up flex flex-col h-auto min-h-[140px]"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-slate-100 line-clamp-1 group-hover:text-white transition-colors">
          {note.title || <span className="text-slate-500 italic">Untitled</span>}
        </h3>
        {note.isPinned && <Icons.Tag className="w-4 h-4 text-indigo-400 fill-current" />}
      </div>
      
      <p className="text-slate-400 text-sm line-clamp-3 mb-4 leading-relaxed font-light">
        {note.content || "Empty note..."}
      </p>

      <div className="mt-auto flex items-center justify-between">
        <span className={`text-xs px-2.5 py-1 rounded-full border ${getCategoryColor(note.category)}`}>
          {note.category}
        </span>
        <span className="text-xs text-slate-500 font-medium">{dateStr}</span>
      </div>
    </div>
  );
};