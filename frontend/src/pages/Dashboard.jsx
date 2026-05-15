import { useState, useEffect } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, Sparkles, Tag, Clock, Loader } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getInsights().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <Loader size={28} className="spinner" style={{ color: 'var(--text3)' }} />
    </div>
  );

  const stats = data?.stats || {};
  const cards = [
    { icon: FileText, label: 'Total Notes', value: stats.total_notes || 0, color: '#7c6af7' },
    { icon: Sparkles, label: 'AI Summaries', value: stats.ai_summarized || 0, color: '#34d399' },
    { icon: Tag, label: 'Archived', value: stats.archived_notes || 0, color: '#fbbf24' },
    { icon: Clock, label: 'AI Requests', value: data?.ai_stats?.total_ai_requests || 0, color: '#f87171' },
  ];

  const chartData = (data?.weekly_activity || []).map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
    edits: parseInt(d.notes_edited)
  }));

  return (
    <div style={{ padding: 32, maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'DM Serif Display', fontSize: 28, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Your productivity overview</p>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {cards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)' }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Weekly activity chart */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>Weekly Activity</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barSize={24}>
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="edits" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>
              No activity this week
            </div>
          )}
        </div>

        {/* Top tags */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>Most Used Tags</h3>
          {(data?.top_tags || []).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.top_tags.map(tag => (
                <div key={tag.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="tag" style={{ minWidth: 80 }}>{tag.name}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--bg3)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 3, background: 'var(--accent)',
                      width: `${Math.min(100, (tag.usage_count / Math.max(...data.top_tags.map(t => t.usage_count))) * 100)}%`
                    }} />
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text3)', minWidth: 20, textAlign: 'right' }}>{tag.usage_count}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text3)', fontSize: 13 }}>No tags yet. Add tags to your notes!</div>
          )}
        </div>
      </div>

      {/* Recent notes */}
      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>Recently Edited</h3>
        {(data?.recent_notes || []).length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.recent_notes.map(note => (
              <div key={note.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg3)', borderRadius: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{note.title}</span>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                  {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text3)', fontSize: 13 }}>No recent notes</div>
        )}
      </div>
    </div>
  );
}
