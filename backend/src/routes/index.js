const express = require('express');
const { signup, login, me } = require('../controllers/authController');
const { getNotes, getNote, createNote, updateNote, deleteNote, generateShareLink, getSharedNote } = require('../controllers/notesController');
const { generateSummary } = require('../controllers/aiController');
const { getInsights } = require('../controllers/insightsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Auth
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.get('/auth/me', authenticate, me);

// Notes
router.get('/notes', authenticate, getNotes);
router.get('/notes/:id', authenticate, getNote);
router.post('/notes', authenticate, createNote);
router.patch('/notes/:id', authenticate, updateNote);
router.delete('/notes/:id', authenticate, deleteNote);

// Share
router.post('/notes/:id/share', authenticate, generateShareLink);
router.get('/shared/:shareId', getSharedNote);

// AI
router.post('/notes/:id/generate-summary', authenticate, generateSummary);

// Insights
router.get('/insights', authenticate, getInsights);

module.exports = router;
