import React, { useState, useEffect, useMemo } from 'react';
import { Note, ViewMode, Category, CATEGORIES } from './types';
import { NoteCard } from './components/NoteCard';
import { Editor } from './components/Editor';
import { Icons } from './components/Icon';
import { v4 as uuidv4 } from 'uuid'; // Actually we don't have uuid lib installed in this env, using custom gen
import { generateTitle } from './services/geminiService';

const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('nova-notes');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [view, setView] = useState<ViewMode>('list');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nova-notes', JSON.stringify(notes));
  }, [notes]);

  const activeNote = useMemo(() => 
    notes.find(n => n.id === activeNoteId), 
  [notes, activeNoteId]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(n => {
        const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              n.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCat = selectedCategory === 'All' || n.category === selectedCategory;
        return matchesSearch && matchesCat;
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes, searchQuery, selectedCategory]);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: generateId(),
      title: '',
      content: '',
      category: 'Personal',
      tags: [],
      isPinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setView('edit');
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
  };

  const handleDeleteNote = (id: string) => {
    if (confirm("Are you sure you want to delete this note?")) {
      setNotes(notes.filter(n => n.id !== id));
      setView('list');
      setActiveNoteId(null);
    }
  };

  const handleNoteClick = (note: Note) => {
    setActiveNoteId(note.id);
    setView('edit');
  };

  // Screen: Edit Mode
  if (view === 'edit' && activeNote) {
    return (
      <Editor 
        note={activeNote} 
        onSave={handleUpdateNote} 
        onBack={() => setView('list')}
        onDelete={handleDeleteNote}
      />
    );
  }

  // Screen: List Mode
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col md:flex-row max-w-7xl mx-auto shadow-2xl overflow-hidden relative">
      
      {/* Sidebar (Desktop) / Drawer (Mobile) */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-800/95 backdrop-blur-md transform transition-transform duration-300 ease-in-out border-r border-slate-700/50
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:w-64 md:flex md:flex-col
      `}>
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 mb-8 flex items-center gap-2">
            <Icons.Sparkles className="text-indigo-400" /> Nova Notes
          </h1>
          
          <nav className="space-y-2">
            <button 
              onClick={() => { setSelectedCategory('All'); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${selectedCategory === 'All' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:bg-slate-700/50'}`}
            >
              <Icons.Menu size={20} /> All Notes
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => { setSelectedCategory(cat); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${selectedCategory === cat ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-700/50'}`}
              >
                <Icons.Tag size={20} /> {cat}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-700/50">
           <p className="text-xs text-slate-600 text-center">Powered by Gemini AI</p>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-900 relative">
        
        {/* Header */}
        <header className="p-4 md:p-6 flex items-center justify-between sticky top-0 z-10 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/50">
          <div className="flex items-center gap-4 w-full">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 text-slate-400 hover:text-white"
            >
              <Icons.Menu size={24} />
            </button>
            
            <div className="relative flex-1 max-w-md group">
              <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search notes..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800 border-none rounded-2xl py-2.5 pl-10 pr-4 text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500/50 outline-none placeholder-slate-500 transition-all"
              />
            </div>
            
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg border-2 border-slate-800 hidden sm:flex">
              N
            </div>
          </div>
        </header>

        {/* Note Grid */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar">
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
              <Icons.PenTool size={48} className="mb-4 text-slate-700" />
              <p>No notes found. Create one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
              {filteredNotes.map(note => (
                <NoteCard key={note.id} note={note} onClick={handleNoteClick} />
              ))}
            </div>
          )}
        </main>

        {/* FAB (Floating Action Button) */}
        <button
          onClick={handleCreateNote}
          className="absolute bottom-6 right-6 h-16 w-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-xl shadow-indigo-900/50 flex items-center justify-center transition-all hover:scale-105 active:scale-95 z-20 group"
        >
          <Icons.Plus size={32} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>

      </div>
    </div>
  );
};

export default App;