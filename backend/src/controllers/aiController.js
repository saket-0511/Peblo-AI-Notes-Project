const pool = require('../config/db');

const generateSummary = async (req, res) => {
  try {
    const noteResult = await pool.query(
      'SELECT * FROM notes WHERE id=$1 AND user_id=$2',
      [req.params.id, req.userId]
    );

    if (noteResult.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = noteResult.rows[0];

    if (!note.content || note.content.trim().length < 20) {
      return res.status(400).json({
        error: 'Note content too short'
      });
    }

    // Fake AI logic
    const summary =
      note.content.substring(0, 120) + '...';

    const actionItems = [
      'Review the note',
      'Update important points',
      'Complete pending tasks'
    ];

    const suggestedTitle =
      note.title && note.title !== 'Untitled Note'
        ? note.title
        : note.content.split(' ').slice(0, 4).join(' ');

    await pool.query(
      `UPDATE notes SET
        ai_summary=$1,
        ai_action_items=$2,
        ai_suggested_title=$3,
        ai_generated_at=NOW()
       WHERE id=$4`,
      [
        summary,
        JSON.stringify(actionItems),
        suggestedTitle,
        note.id
      ]
    );

    res.json({
      summary,
      action_items: actionItems,
      suggested_title: suggestedTitle
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'AI generation failed'
    });
  }
};

module.exports = { generateSummary };