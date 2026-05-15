const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const getNotes = async (req, res) => {
  const { search, tag, archived, sort = 'updated_at' } = req.query;
  try {
    let query = `
      SELECT n.*, 
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color))
          FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.user_id = $1
    `;
    const params = [req.userId];
    let idx = 2;

    query += ` AND n.is_archived = ${archived === 'true' ? 'true' : 'false'}`;

    if (search) {
      query += ` AND (n.title ILIKE $${idx} OR n.content ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    if (tag) {
      query += ` AND EXISTS (
        SELECT 1 FROM note_tags nt2
        JOIN tags t2 ON nt2.tag_id = t2.id
        WHERE nt2.note_id = n.id AND t2.name = $${idx}
      )`;
      params.push(tag);
      idx++;
    }

    query += ` GROUP BY n.id ORDER BY n.${sort === 'title' ? 'title' : 'updated_at'} DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getNote = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT n.*,
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color))
          FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.id = $1 AND n.user_id = $2
      GROUP BY n.id
    `, [req.params.id, req.userId]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Note not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const createNote = async (req, res) => {
  const { title = 'Untitled Note', content = '', tags = [] } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO notes (user_id, title, content) VALUES ($1,$2,$3) RETURNING *',
      [req.userId, title, content]
    );
    const note = result.rows[0];
    if (tags.length > 0) await attachTags(note.id, req.userId, tags);
    res.status(201).json({ ...note, tags: [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateNote = async (req, res) => {
  const { title, content, tags, is_archived } = req.body;
  try {
    const existing = await pool.query(
      'SELECT id FROM notes WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]
    );
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Note not found' });

    const fields = [];
    const params = [];
    let idx = 1;

    if (title !== undefined) { fields.push(`title=$${idx++}`); params.push(title); }
    if (content !== undefined) { fields.push(`content=$${idx++}`); params.push(content); }
    if (is_archived !== undefined) { fields.push(`is_archived=$${idx++}`); params.push(is_archived); }
    fields.push(`updated_at=NOW()`);
    params.push(req.params.id, req.userId);

    const result = await pool.query(
      `UPDATE notes SET ${fields.join(',')} WHERE id=$${idx++} AND user_id=$${idx} RETURNING *`,
      params
    );

    if (tags !== undefined) {
      await pool.query('DELETE FROM note_tags WHERE note_id=$1', [req.params.id]);
      if (tags.length > 0) await attachTags(req.params.id, req.userId, tags);
    }

    const note = await getFullNote(req.params.id);
    res.json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteNote = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM notes WHERE id=$1 AND user_id=$2 RETURNING id', [req.params.id, req.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const generateShareLink = async (req, res) => {
  try {
    const existing = await pool.query(
      'SELECT id FROM notes WHERE id=$1 AND user_id=$2', [req.params.id, req.userId]
    );
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Note not found' });

    const shareId = uuidv4().replace(/-/g, '').substring(0, 16);
    const result = await pool.query(
      'UPDATE notes SET share_id=$1, is_public=true WHERE id=$2 AND user_id=$3 RETURNING share_id',
      [shareId, req.params.id, req.userId]
    );
    const shareUrl = `${process.env.FRONTEND_URL}/share/${result.rows[0].share_id}`;
    res.json({ share_url: shareUrl, share_id: result.rows[0].share_id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getSharedNote = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT n.id, n.title, n.content, n.created_at, n.updated_at, n.ai_summary, n.ai_action_items,
        u.name AS author_name,
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color))
          FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
      FROM notes n
      JOIN users u ON n.user_id = u.id
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.share_id=$1 AND n.is_public=true
      GROUP BY n.id, u.name
    `, [req.params.shareId]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Note not found or not public' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Helpers
const attachTags = async (noteId, userId, tagNames) => {
  for (const name of tagNames) {
    const tag = await pool.query(
      `INSERT INTO tags (user_id, name) VALUES ($1,$2)
       ON CONFLICT (user_id, name) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
      [userId, name.trim().toLowerCase()]
    );
    await pool.query(
      'INSERT INTO note_tags (note_id, tag_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [noteId, tag.rows[0].id]
    );
  }
};

const getFullNote = async (noteId) => {
  const result = await pool.query(`
    SELECT n.*,
      COALESCE(json_agg(DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color))
        FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
    FROM notes n
    LEFT JOIN note_tags nt ON n.id = nt.note_id
    LEFT JOIN tags t ON nt.tag_id = t.id
    WHERE n.id = $1 GROUP BY n.id
  `, [noteId]);
  return result.rows[0];
};

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote, generateShareLink, getSharedNote };
