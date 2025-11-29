import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Note, Category, CATEGORIES } from '../types';
import { Icons } from './Icon';
import { generateTitle, polishText, continueWriting, summarizeNote } from '../services/geminiService';

interface EditorProps {
  note: Note;
  onSave: (note: Note) => void;
  onBack: () => void;
  onDelete: (id: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ note, onSave, onBack, onDelete }) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [category, setCategory] = useState<Category>(note.category);
  const [isSaving, setIsSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiMenu, setShowAiMenu] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('Just now');
  
  // Debounced auto-save effect could go here, but for simplicity we save on unmount or back
  // For this demo, we'll just save when the user clicks back or manually saves.
  
  // Update timestamp display
  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Date.now() - note.updatedAt;
      if (diff < 60000) setLastSaved('Just now');
      else setLastSaved(`${Math.floor(diff / 60000)}m ago`);
    }, 60000);
    return () => clearInterval(interval);
  }, [note.updatedAt]);

  const handleSave = useCallback(() => {
    setIsSaving(true);
    const updatedNote: Note = {
      ...note,
      title,
      content,
      category,
      updatedAt: Date.now()
    };
    onSave(updatedNote);
    setTimeout(() => setIsSaving(false), 500);
  }, [title, content, category, note, onSave]);

  const handleAIAction = async (action: 'polish' | 'continue' | 'summarize' | 'title') => {
    setAiLoading(true);
    setShowAiMenu(false);
    try {
      if (action === 'title') {
        const newTitle = await generateTitle(content);
        setTitle(newTitle);
      } else if (action === 'polish') {
        const polished = await polishText(content);
        setContent(polished);
      } else if (action === 'continue') {
        const extension = await continueWriting(content);
        setContent(prev => prev + (prev ? "\n\n" : "") + extension);
      } else if (action === 'summarize') {
        const summary = await summarizeNote(content);
        setContent(prev => `**Summary:**\n${summary}\n\n---\n\n${prev}`);
      }
      handleSave();
    } catch (e) {
      alert("AI Service unavailable. Check API Key.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 animate-fade-in relative">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 glass sticky top-0 z-20">
        <button 
          onClick={() => { handleSave(); onBack(); }}
          className="p-2 rounded-full hover:bg-slate-700/50 text-slate-300 transition-colors"
        >
          <Icons.ArrowLeft size={24} />
        </button>
        
        <div className="flex items-center gap-2">
           <span className="text-xs text-slate-500 hidden sm:block">
            {isSaving ? 'Saving...' : `Saved ${lastSaved}`}
           </span>
           <button 
            onClick={() => onDelete(note.id)}
            className="p-2 rounded-full hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition-colors"
          >
            <Icons.Trash2 size={20} />
          </button>
           <button 
            onClick={handleSave}
            className="p-2 rounded-full hover:bg-slate-700/50 text-slate-300 transition-colors"
          >
            <Icons.Check size={24} />
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6 max-w-3xl mx-auto w-full">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full bg-transparent text-3xl font-bold text-white placeholder-slate-600 border-none outline-none mb-4"
        />
        
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                category === cat 
                  ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start typing..."
          className="w-full h-[calc(100vh-250px)] bg-transparent text-lg text-slate-300 placeholder-slate-600 resize-none outline-none leading-relaxed"
        />
      </div>

      {/* AI Toolbar (Bottom) */}
      <div className="absolute bottom-6 right-6 z-30 flex flex-col items-end gap-3">
        {showAiMenu && (
          <div className="bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-2 mb-2 w-48 animate-slide-up origin-bottom-right">
             <div className="text-xs font-bold text-slate-500 px-3 py-2 uppercase tracking-wider">Gemini AI</div>
             <button onClick={() => handleAIAction('title')} className="w-full text-left px-3 py-2.5 hover:bg-slate-700/50 rounded-lg text-slate-200 text-sm flex items-center gap-2">
                <Icons.Tag size={16} /> Generate Title
             </button>
             <button onClick={() => handleAIAction('polish')} className="w-full text-left px-3 py-2.5 hover:bg-slate-700/50 rounded-lg text-slate-200 text-sm flex items-center gap-2">
                <Icons.Sparkles size={16} /> Polish Text
             </button>
             <button onClick={() => handleAIAction('continue')} className="w-full text-left px-3 py-2.5 hover:bg-slate-700/50 rounded-lg text-slate-200 text-sm flex items-center gap-2">
                <Icons.PenTool size={16} /> Continue Writing
             </button>
             <button onClick={() => handleAIAction('summarize')} className="w-full text-left px-3 py-2.5 hover:bg-slate-700/50 rounded-lg text-slate-200 text-sm flex items-center gap-2">
                <Icons.MoreVertical size={16} /> Summarize
             </button>
          </div>
        )}
        
        <button
          onClick={() => setShowAiMenu(!showAiMenu)}
          disabled={aiLoading}
          className={`h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${aiLoading ? 'animate-pulse' : ''}`}
        >
          {aiLoading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
             <Icons.Sparkles size={24} className={showAiMenu ? 'rotate-180 transition-transform' : 'transition-transform'} />
          )}
        </button>
      </div>
    </div>
  );
};