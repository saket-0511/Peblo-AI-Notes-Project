import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../api';
import { Sparkles, Loader, Lock } from 'lucide-react';

export default function SharedNote() {
  const { shareId } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSharedNote(shareId)
      .then(setNote)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <Loader size={28} className="spinner" style={{ color: 'var(--text3)' }} />
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', gap: 12 }}>
      <Lock size={40} style={{ color: 'var(--text3)' }} />
      <h2 style={{ color: 'var(--text)' }}>Note not found</h2>
      <p style={{ color: 'var(--text2)' }}>This note may have been made private or deleted.</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32, color: 'var(--text3)', fontSize: 13 }}>
          <Sparkles size={14} style={{ color: 'var(--accent)' }} />
          <span>Shared from Peblo Notes</span>
          <span style={{ marginLeft: 'auto' }}>by {note.author_name}</span>
        </div>

        <h1 style={{ fontFamily: 'DM Serif Display', fontSize: 36, marginBottom: 12, lineHeight: 1.2 }}>{note.title}</h1>

        {/* Tags */}
        {(note.tags || []).length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
            {note.tags.map(t => <span key={t.id} className="tag">{t.name}</span>)}
          </div>
        )}

        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 32 }}>
          Last updated {new Date(note.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>

        {/* AI Summary box */}
        {note.ai_summary && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent2)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
              <Sparkles size={14} /> AI Summary
            </div>
            <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6 }}>{note.ai_summary}</p>
            {note.ai_action_items?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>ACTION ITEMS</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {note.ai_action_items.map((item, i) => (
                    <li key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--text2)', alignItems: 'flex-start' }}>
                      <div style={{ width: 14, height: 14, border: '2px solid var(--border2)', borderRadius: 3, marginTop: 2, flexShrink: 0 }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div style={{ color: 'var(--text)', lineHeight: 1.8, fontSize: 16 }}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.content}</ReactMarkdown>
        </div>

        {/* Footer */}
        <div style={{ marginTop: 60, paddingTop: 20, borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--text3)', fontSize: 12 }}>
          Made with Peblo Notes — AI-powered workspace
        </div>
      </div>
    </div>
  );
}
