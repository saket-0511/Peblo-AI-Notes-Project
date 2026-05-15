import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api';
import NoteEditor from '../components/notes/NoteEditor';
import NotesList from '../components/notes/NotesList';
import { Plus, Search, Archive, FileText } from 'lucide-react';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const debounceRef = useRef(null);

  const fetchNotes = useCallback(async (s = search, t = activeTag) => {
    setLoading(true);
    try {
      const params = {};
      if (s) params.search = s;
      if (t) params.tag = t;
      if (showArchived) params.archived = 'true';
      const data = await api.getNotes(params);
      setNotes(data);
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => { fetchNotes(search, activeTag); }, [showArchived]);

  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchNotes(val, activeTag), 350);
  };

  const handleTagFilter = (tag) => {
    const t = tag === activeTag ? '' : tag;
    setActiveTag(t);
    fetchNotes(search, t);
  };

  const createNote = async () => {
    const note = await api.createNote({ title: 'Untitled Note', content: '' });
    await fetchNotes();
    setSelectedNote(note);
  };

  const handleNoteUpdate = (updated) => {
    setNotes(prev => prev.map(n => n.id === updated.id ? { ...n, ...updated } : n));
    if (selectedNote?.id === updated.id) setSelectedNote(updated);
  };

  const handleNoteDelete = async (id) => {
    await api.deleteNote(id);
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selectedNote?.id === id) setSelectedNote(null);
  };

  // Collect all tags from notes
  const allTags = [...new Map(notes.flatMap(n => n.tags || []).map(t => [t.name, t])).values()];

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Notes list panel */}
      <div style={{ width: 280, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--bg2)', flexShrink: 0 }}>
        {/* Header */}
        <div style={{ padding: '16px 16px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>{showArchived ? 'Archived' : 'Notes'}</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowArchived(p => !p)}
                title={showArchived ? 'Show active' : 'Show archived'}
                style={{ padding: '5px 8px', color: showArchived ? 'var(--accent2)' : 'var(--text2)' }}>
                <Archive size={14} />
              </button>
              <button className="btn btn-primary btn-sm" onClick={createNote}>
                <Plus size={14} /> New
              </button>
            </div>
          </div>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input className="input" placeholder="Search notes..." value={search}
              onChange={e => handleSearch(e.target.value)}
              style={{ paddingLeft: 32, fontSize: 13, padding: '8px 10px 8px 32px' }} />
          </div>
          {/* Tags filter */}
          {allTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
              {allTags.map(tag => (
                <button key={tag.name} onClick={() => handleTagFilter(tag.name)}
                  className="tag" style={{
                    cursor: 'pointer', border: 'none',
                    background: activeTag === tag.name ? 'var(--accent)' : 'var(--accent-bg)',
                    color: activeTag === tag.name ? '#fff' : 'var(--accent2)',
                  }}>
                  {tag.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* List */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          <NotesList notes={notes} loading={loading} selectedId={selectedNote?.id}
            onSelect={setSelectedNote} onDelete={handleNoteDelete} />
        </div>
      </div>

      {/* Editor panel */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {selectedNote ? (
          <NoteEditor key={selectedNote.id} note={selectedNote}
            onUpdate={handleNoteUpdate} onDelete={handleNoteDelete}
            onRefresh={fetchNotes} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text3)', gap: 12 }}>
            <FileText size={48} strokeWidth={1} />
            <p>Select a note or create a new one</p>
            <button className="btn btn-primary" onClick={createNote}><Plus size={16} /> New Note</button>
          </div>
        )}
      </div>
    </div>
  );
}
