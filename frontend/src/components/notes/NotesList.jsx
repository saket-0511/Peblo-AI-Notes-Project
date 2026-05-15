import { Loader, Trash2 } from 'lucide-react';

export default function NotesList({ notes, loading, selectedId, onSelect, onDelete }) {
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
      <Loader size={20} className="spinner" style={{ color: 'var(--text3)' }} />
    </div>
  );

  if (!notes.length) return (
    <div style={{ padding: 24, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>
      No notes found
    </div>
  );

  return (
    <div style={{ padding: '0 8px 8px' }}>
      {notes.map(note => (
        <div key={note.id}
          onClick={() => onSelect(note)}
          style={{
            padding: '10px 12px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
            background: selectedId === note.id ? 'var(--accent-bg)' : 'transparent',
            border: selectedId === note.id ? '1px solid rgba(124,106,247,0.2)' : '1px solid transparent',
            transition: 'all 0.1s', position: 'relative',
          }}
          onMouseEnter={e => {
            if (selectedId !== note.id) e.currentTarget.style.background = 'var(--bg3)';
            e.currentTarget.querySelector('.del-btn').style.opacity = '1';
          }}
          onMouseLeave={e => {
            if (selectedId !== note.id) e.currentTarget.style.background = 'transparent';
            e.currentTarget.querySelector('.del-btn').style.opacity = '0';
          }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, fontWeight: 500, color: 'var(--text)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}>{note.title}</div>
              {note.content && (
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {note.content.replace(/[#*`]/g, '').substring(0, 60)}
                </div>
              )}
              <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                {(note.tags || []).slice(0, 3).map(t => (
                  <span key={t.id} className="tag" style={{ fontSize: 10, padding: '1px 6px' }}>{t.name}</span>
                ))}
              </div>
            </div>
            <button className="del-btn btn" onClick={e => { e.stopPropagation(); onDelete(note.id); }}
              style={{ opacity: 0, padding: '2px 4px', background: 'transparent', border: 'none', color: 'var(--text3)', flexShrink: 0, transition: 'opacity 0.15s' }}>
              <Trash2 size={12} />
            </button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
            {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </div>
      ))}
    </div>
  );
}
