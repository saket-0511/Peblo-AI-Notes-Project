# Sample API Outputs

## POST /api/auth/signup
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhMWIyYzNkNCIsImlhdCI6MTcxNTY5NjAwMCwiZXhwIjoxNzE2MzAwODAwfQ.abc123",
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Saket Kumar Jha",
    "email": "saket@example.com"
  }
}
```

## GET /api/notes?search=sprint
```json
[
  {
    "id": "note_001",
    "title": "Sprint 12 Planning",
    "content": "## Goals\n- Ship authentication\n- Deploy backend\n- Code review session",
    "is_archived": false,
    "share_id": "abc123def456ghi7",
    "is_public": true,
    "ai_summary": "Sprint planning session covering authentication, backend deployment, and code reviews.",
    "ai_action_items": ["Ship authentication module", "Deploy backend to staging", "Schedule code review"],
    "ai_suggested_title": "Sprint 12 Planning Notes",
    "tags": [
      { "id": "tag_001", "name": "work", "color": "#6366f1" },
      { "id": "tag_002", "name": "planning", "color": "#6366f1" }
    ],
    "created_at": "2026-05-14T08:00:00Z",
    "updated_at": "2026-05-14T12:00:00Z"
  }
]
```

## POST /api/notes/:id/generate-summary
```json
{
  "summary": "Weekly project planning discussion covering UI mockups, API structure review, and team assignments for the upcoming sprint cycle.",
  "action_items": [
    "Prepare UI mockups for dashboard screens",
    "Review and finalize API structure",
    "Schedule follow-up meeting with design team",
    "Update project timeline in Notion"
  ],
  "suggested_title": "Sprint 12 Planning Notes"
}
```

## GET /api/insights
```json
{
  "stats": {
    "total_notes": "12",
    "archived_notes": "3",
    "ai_summarized": "7"
  },
  "recent_notes": [
    { "id": "note_001", "title": "Sprint Planning", "updated_at": "2026-05-14T12:00:00Z" },
    { "id": "note_002", "title": "Meeting Notes", "updated_at": "2026-05-13T16:30:00Z" }
  ],
  "top_tags": [
    { "name": "work", "color": "#6366f1", "usage_count": "8" },
    { "name": "ideas", "color": "#6366f1", "usage_count": "5" },
    { "name": "personal", "color": "#6366f1", "usage_count": "3" }
  ],
  "ai_stats": {
    "total_ai_requests": "15",
    "total_tokens": "24680"
  },
  "weekly_activity": [
    { "date": "2026-05-08", "notes_edited": "2" },
    { "date": "2026-05-09", "notes_edited": "4" },
    { "date": "2026-05-13", "notes_edited": "1" },
    { "date": "2026-05-14", "notes_edited": "5" }
  ]
}
```

## GET /api/shared/:shareId (public endpoint)
```json
{
  "id": "note_001",
  "title": "Sprint 12 Planning Notes",
  "content": "## Goals\n- Ship authentication\n- Deploy backend\n\n## Discussion Points\n...",
  "author_name": "Saket Kumar Jha",
  "ai_summary": "Sprint planning covering authentication and deployment goals.",
  "ai_action_items": ["Ship authentication module", "Deploy backend"],
  "tags": [{ "id": "tag_001", "name": "work", "color": "#6366f1" }],
  "created_at": "2026-05-14T08:00:00Z",
  "updated_at": "2026-05-14T12:00:00Z"
}
```
