import { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../../api';
import {
  Sparkles, Share2, Archive, ArchiveRestore, Eye, Edit3,
  Plus, X, Loader, CheckCircle, Copy, Check, Tag
} from 'lucide-react';

export default function NoteEditor({ note, onUpdate, onDelete, onRefresh }) {
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [tags, setTags] = useState((note.tags || []).map(t => t.name));
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState(
    note.ai_summary ? { summary: note.ai_summary, action_items: note.ai_action_items || [], suggested_title: note.ai_suggested_title } : null
  );
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const saveTimer = useRef(null);
  const mounted = useRef(false);

  const save = useCallback(async (t, c, tgs) => {
    setSaving(true);
    try {
      const updated = await api.updateNote(note.id, { title: t, content: c, tags: tgs });
      onUpdate(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } finally {
      setSaving(false);
    }
  }, [note.id, onUpdate]);

  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(title, content, tags), 800);
  }, [title, content, tags]);

  const addTag = (e) => {
    e.preventDefault();
    const t = newTag.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
    setNewTag('');
    setShowTagInput(false);
  };

  const removeTag = (tag) => setTags(prev => prev.filter(t => t !== tag));

  const handleAI = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    try {
      await save(title, content, tags);
      const data = await api.generateSummary(note.id);
      setAiData(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleShare = async () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }
    try {
      const data = await api.shareNote(note.id);
      setShareUrl(data.share_url);
      navigator.clipboard.writeText(data.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleArchive = async () => {
    const updated = await api.updateNote(note.id, { is_archived: !note.is_archived });
    onUpdate(updated);
    onRefresh();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
        {/* Save status */}
        <div style={{ fontSize: 12, color: 'var(--text3)', marginRight: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
          {saving && <><Loader size={12} className="spinner" /> Saving...</>}
          {saved && !saving && <><CheckCircle size={12} style={{ color: 'var(--green)' }} /> Saved</>}
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          {tags.map(tag => (
            <span key={tag} className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              {tag}
              <button onClick={() => removeTag(tag)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--accent2)', lineHeight: 1 }}>
                <X size={10} />
              </button>
            </span>
          ))}
          {showTagInput ? (
            <form onSubmit={addTag} style={{ display: 'flex', gap: 4 }}>
              <input className="input" value={newTag} onChange={e => setNewTag(e.target.value)}
                placeholder="tag name" autoFocus
                style={{ width: 90, padding: '3px 8px', fontSize: 12 }}
                onBlur={() => !newTag && setShowTagInput(false)} />
              <button type="submit" className="btn btn-ghost btn-sm">Add</button>
            </form>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowTagInput(true)}>
              <Tag size={11} /> Tag
            </button>
          )}
        </div>

        <button className="btn btn-ghost btn-sm" onClick={() => setPreview(p => !p)}
          style={{ color: preview ? 'var(--accent2)' : 'var(--text2)' }}>
          {preview ? <Edit3 size={14} /> : <Eye size={14} />}
          {preview ? 'Edit' : 'Preview'}
        </button>

        <button className="btn btn-ghost btn-sm" onClick={handleArchive}>
          {note.is_archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
        </button>

        <button className="btn btn-ghost btn-sm" onClick={handleShare} title={shareUrl ? 'Copy link' : 'Get share link'}>
          {copied ? <Check size={14} style={{ color: 'var(--green)' }} /> : shareUrl ? <Copy size={14} /> : <Share2 size={14} />}
          {copied ? 'Copied!' : shareUrl ? 'Copy link' : 'Share'}
        </button>

        <button className="btn btn-primary btn-sm" onClick={handleAI} disabled={aiLoading}>
          {aiLoading ? <Loader size={14} className="spinner" /> : <Sparkles size={14} />}
          AI Summary
        </button>
      </div>

      {/* Editor area */}
      <div style={{ flex: 1, overflow: 'auto', padding: 32, maxWidth: 820, margin: '0 auto', width: '100%' }}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Note title"
          style={{
            width: '100%', background: 'transparent', border: 'none', outline: 'none',
            fontSize: 28, fontWeight: 600, color: 'var(--text)', marginBottom: 16,
            fontFamily: 'DM Serif Display'
          }}
        />

        {preview ? (
          <div className="markdown-preview" style={{ color: 'var(--text)', lineHeight: 1.7 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || '*Nothing to preview*'}</ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Start writing... (Markdown supported)"
            style={{
              width: '100%', minHeight: '60vh', background: 'transparent', border: 'none',
              outline: 'none', resize: 'none', color: 'var(--text)', fontSize: 15,
              lineHeight: 1.7, fontFamily: 'DM Sans'
            }}
          />
        )}

        {/* AI Results */}
        {aiData && (
          <div className="fade-in" style={{ marginTop: 32, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, color: 'var(--accent2)', fontSize: 14, fontWeight: 600 }}>
              <Sparkles size={16} /> AI Analysis
            </div>

            {aiData.suggested_title && aiData.suggested_title !== title && (
              <div style={{ marginBottom: 14, padding: '8px 12px', background: 'var(--accent-bg)', borderRadius: 8, border: '1px solid rgba(124,106,247,0.2)' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>SUGGESTED TITLE</div>
                <div style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {aiData.suggested_title}
                  <button className="btn btn-ghost btn-sm" onClick={() => setTitle(aiData.suggested_title)}>Use this</button>
                </div>
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>SUMMARY</div>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{aiData.summary}</p>
            </div>

            {aiData.action_items?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>ACTION ITEMS</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {aiData.action_items.map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 14, color: 'var(--text2)' }}>
                      <div style={{ width: 16, height: 16, border: '2px solid var(--border2)', borderRadius: 4, marginTop: 1, flexShrink: 0 }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
