const pool = require('../config/db');

const getInsights = async (req, res) => {
  try {
    const [notesStats, recentNotes, topTags, aiStats, weeklyActivity] = await Promise.all([
      pool.query(`
        SELECT 
          COUNT(*) FILTER (WHERE NOT is_archived) AS total_notes,
          COUNT(*) FILTER (WHERE is_archived) AS archived_notes,
          COUNT(*) FILTER (WHERE ai_summary IS NOT NULL) AS ai_summarized
        FROM notes WHERE user_id=$1
      `, [req.userId]),

      pool.query(`
        SELECT id, title, updated_at FROM notes
        WHERE user_id=$1 AND NOT is_archived
        ORDER BY updated_at DESC LIMIT 5
      `, [req.userId]),

      pool.query(`
        SELECT t.name, t.color, COUNT(nt.note_id) AS usage_count
        FROM tags t
        JOIN note_tags nt ON t.id = nt.tag_id
        JOIN notes n ON nt.note_id = n.id
        WHERE t.user_id=$1
        GROUP BY t.id, t.name, t.color
        ORDER BY usage_count DESC LIMIT 8
      `, [req.userId]),

      pool.query(`
        SELECT 
          COUNT(*) AS total_ai_requests,
          COALESCE(SUM(tokens_used), 0) AS total_tokens
        FROM ai_usage_logs WHERE user_id=$1
      `, [req.userId]),

      pool.query(`
        SELECT DATE(updated_at) AS date, COUNT(*) AS notes_edited
        FROM notes
        WHERE user_id=$1 AND updated_at >= NOW() - INTERVAL '7 days'
        GROUP BY DATE(updated_at)
        ORDER BY date ASC
      `, [req.userId])
    ]);

    res.json({
      stats: notesStats.rows[0],
      recent_notes: recentNotes.rows,
      top_tags: topTags.rows,
      ai_stats: aiStats.rows[0],
      weekly_activity: weeklyActivity.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getInsights };
