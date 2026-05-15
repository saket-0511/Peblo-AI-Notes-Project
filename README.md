# Peblo Notes — AI-Powered Collaborative Notes Workspace

A full-stack notes application with AI-generated summaries, action item extraction, tags, search, public sharing, and productivity insights.

---

## Architecture

```
frontend/          React + Vite (port 5173)
backend/           Node.js + Express (port 5000)
database/          PostgreSQL
ai/                Anthropic Claude (claude-sonnet-4-20250514)
```

### Key Design Decisions
- JWT authentication with 7-day expiry stored in localStorage
- Auto-save with 800ms debounce on every keystroke
- AI summaries use structured JSON prompts for reliable parsing
- Share links use short random IDs (16 char) — no login required for public access
- Rate limiting: 100 req/15min global, 10 req/min for AI endpoints

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally
- Anthropic API key (get one at console.anthropic.com)

### 1. Clone and install

```bash
git clone <repo-url>
cd peblo-notes

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure environment

**Backend** (`backend/.env`):
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/peblo_notes
JWT_SECRET=your_random_secret_here_min_32_chars
ANTHROPIC_API_KEY=sk-ant-...
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Set up database

```bash
# Create the database
createdb peblo_notes

# Run migrations
cd backend && npm run db:init
```

### 4. Run the app

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Visit `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | No | Register new user |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/notes | Yes | List notes (search, tag, archived filters) |
| POST | /api/notes | Yes | Create note |
| GET | /api/notes/:id | Yes | Get single note |
| PATCH | /api/notes/:id | Yes | Update note |
| DELETE | /api/notes/:id | Yes | Delete note |
| POST | /api/notes/:id/share | Yes | Generate public share link |
| GET | /api/shared/:shareId | No | Get public shared note |
| POST | /api/notes/:id/generate-summary | Yes | Generate AI summary |
| GET | /api/insights | Yes | Get productivity dashboard data |

### Query Parameters for GET /api/notes
- `search` — full-text search in title and content
- `tag` — filter by tag name
- `archived` — `true` to show archived notes
- `sort` — `updated_at` (default) or `title`

---

## Database Schema

```sql
users          id, name, email, password_hash, created_at
notes          id, user_id, title, content, is_archived, share_id,
               is_public, ai_summary, ai_action_items (JSONB),
               ai_suggested_title, ai_generated_at, created_at, updated_at
tags           id, user_id, name, color, created_at
note_tags      note_id, tag_id (junction table)
ai_usage_logs  id, user_id, note_id, action, tokens_used, created_at
```

---

## Features

### Notes Workspace
- Create, edit, delete notes
- Auto-save with debounce (800ms)
- Archive / unarchive
- Full markdown support with live preview toggle

### Tags & Organisation
- Add/remove tags per note
- Filter notes by tag in sidebar
- Tag usage stats in dashboard

### AI Integration (Claude)
- Generate summary (2-3 sentences)
- Extract action items as a checklist
- Suggest a better title if current is vague
- Usage tracked per user in ai_usage_logs

### Search & Filtering
- Keyword search across title + content (ILIKE)
- Tag filtering
- Toggle archived notes view
- Sort by last updated

### Public Sharing
- Generate a unique public URL per note
- Shared page shows note content, tags, and AI summary
- No login required to view shared notes

### Dashboard Insights
- Total notes, archived count, AI-summarized count
- Weekly activity bar chart (recharts)
- Most used tags with usage bar
- Recently edited notes list
- Total AI requests made

---

## Sample API Responses

**POST /api/auth/login**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": "USR_001", "name": "Saket Kumar Jha", "email": "saket@example.com" }
}
```

**GET /api/notes**
```json
[
  {
    "id": "NOTE_001",
    "title": "Sprint Planning",
    "content": "## Goals\n- Ship auth\n- Deploy backend",
    "tags": [{ "id": "TAG_001", "name": "work", "color": "#6366f1" }],
    "ai_summary": "Notes from sprint planning covering auth and deployment goals.",
    "updated_at": "2026-05-14T12:00:00Z"
  }
]
```

**POST /api/notes/:id/generate-summary**
```json
{
  "summary": "Weekly project planning discussion covering UI mockups and API review.",
  "action_items": ["Prepare UI mockups", "Review API structure", "Schedule follow-up"],
  "suggested_title": "Sprint 12 Planning Notes"
}
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, React Router, Recharts, react-markdown |
| Backend | Node.js, Express, JWT, bcryptjs |
| Database | PostgreSQL with pg driver |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| Security | Helmet, express-rate-limit, bcrypt (12 rounds) |

---

## Optional Enhancements (not yet implemented)
- Real-time collaboration via WebSockets
- Dark/light mode toggle
- Keyboard shortcuts (Ctrl+S to save, Ctrl+/ for shortcuts panel)
- Deployment on Railway / Render / Vercel

---

## Notes on Security
- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens expire in 7 days
- Rate limiting on all routes, stricter on AI endpoints
- Helmet.js for security headers
- No secrets committed (see .env.example)
