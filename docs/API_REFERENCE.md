# API Reference

The Peblo AI API is built with a RESTful design. All endpoints return JSON and are prefixed with `/api/v1`.

## 🔐 Authentication

### POST `/auth/register`
Register a new user.
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```

### POST `/auth/login`
Authenticate and receive tokens.
- **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "user": { "id": "uuid", "name": "John Doe", "email": "..." },
      "accessToken": "ey..."
    }
  }
  ```
  *Refresh token is set as an HTTP-only cookie.*

---

## 📝 Notes Management

### GET `/notes`
Fetch all notes with pagination and filters.
- **Query Params:** `page`, `limit`, `search`, `tag`, `isFavorited`, `status`
- **Response:**
  ```json
  {
    "status": "success",
    "data": [ ... ],
    "pagination": { "total": 45, "pages": 5, "current": 1 }
  }
  ```

### POST `/notes`
Create a new note.
- **Request Body:**
  ```json
  {
    "title": "Project Meeting",
    "content": "Discuss AI integration...",
    "tags": ["work", "ai"]
  }
  ```

---

## 🤖 AI Features

### POST `/ai/summarize`
Generate a summary for a specific note.
- **Request Body:** `{ "noteId": "uuid" }`
- **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "summary": "This note discusses the integration of AI models..."
    }
  }
  ```

### POST `/ai/chat`
Ask a question about a note's content.
- **Request Body:** `{ "noteId": "uuid", "message": "What are the key points?" }`
- **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "response": "The key points mentioned in the note are...",
      "tokensUsed": 245
    }
  }
  ```

---

## 📊 Analytics

### GET `/analytics/usage`
Get AI usage and productivity stats.
- **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "totalNotes": 12,
      "aiRequestsThisMonth": 45,
      "topTags": ["ai", "work"],
      "lastActive": "2026-05-16T19:00:00Z"
    }
  }
  ```
