# Chat API Documentation

## Overview
The Chat API provides endpoints for managing messages and users in a real-time chat application. The API is built with Next.js and supports full CRUD operations.

**Base URL:** `/api/chat`

---

## Endpoints

### GET - Retrieve Data

#### Get All Messages
```
GET /api/chat?action=messages
```
Returns all messages sorted by timestamp (oldest first).

**Response:**
```json
{
  "messages": [
    {
      "id": "abc123",
      "username": "john_doe",
      "content": "Hello everyone!",
      "timestamp": "2024-04-16T10:30:00Z",
      "type": "user"
    }
  ]
}
```

#### Get All Users
```
GET /api/chat?action=users
```
Returns all registered users and user count.

**Response:**
```json
{
  "users": [
    {
      "id": "user_1",
      "username": "john_doe",
      "joinedAt": "2024-04-16T10:00:00Z"
    }
  ],
  "count": 1
}
```

#### Get Message History (Paginated)
```
GET /api/chat?action=history&limit=50&offset=0
```
Returns paginated message history with most recent messages first.

**Query Parameters:**
- `limit` (optional): Number of messages to return (default: 50)
- `offset` (optional): Number of messages to skip (default: 0)

**Response:**
```json
{
  "messages": [...],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

#### Get User Details
```
GET /api/chat?action=user&id=user_id
```
Returns details of a specific user.

**Query Parameters:**
- `id` (required): The user ID

**Response:**
```json
{
  "user": {
    "id": "user_1",
    "username": "john_doe",
    "joinedAt": "2024-04-16T10:00:00Z"
  }
}
```

**Error Response:**
```json
{
  "error": "User not found"
}
```
Status: 404

---

### POST - Create Data

#### Add a Message
```
POST /api/chat
```
Creates a new message.

**Request Body:**
```json
{
  "action": "add-message",
  "message": {
    "username": "john_doe",
    "content": "Hello everyone!"
  }
}
```

**Response:**
```json
{
  "message": {
    "id": "abc123",
    "username": "john_doe",
    "content": "Hello everyone!",
    "timestamp": "2024-04-16T10:30:00Z",
    "type": "user"
  }
}
```
Status: 201

#### Register a User
```
POST /api/chat
```
Registers a new user.

**Request Body:**
```json
{
  "action": "register-user",
  "user": {
    "username": "john_doe"
  }
}
```

**Response:**
```json
{
  "user": {
    "id": "user_1",
    "username": "john_doe",
    "joinedAt": "2024-04-16T10:00:00Z"
  }
}
```
Status: 201

#### Clear All Messages (Admin)
```
POST /api/chat
```
Deletes all messages from the system.

**Request Body:**
```json
{
  "action": "clear-messages"
}
```

**Response:**
```json
{
  "message": "Cleared 150 messages",
  "cleared": 150
}
```

---

### DELETE - Remove Data

#### Delete a Message
```
DELETE /api/chat
```
Deletes a specific message.

**Request Body:**
```json
{
  "action": "delete-message",
  "messageId": "abc123"
}
```

**Response:**
```json
{
  "message": "Message deleted successfully"
}
```

**Error Response:**
```json
{
  "error": "Message not found"
}
```
Status: 404

#### Remove a User
```
DELETE /api/chat
```
Removes a user from the system.

**Request Body:**
```json
{
  "action": "remove-user",
  "userId": "user_1"
}
```

**Response:**
```json
{
  "message": "User removed successfully"
}
```

---

### PATCH - Update Data

#### Update a Message
```
PATCH /api/chat
```
Updates a specific message.

**Request Body:**
```json
{
  "action": "update-message",
  "messageId": "abc123",
  "updates": {
    "content": "Updated message content"
  }
}
```

**Response:**
```json
{
  "message": {
    "id": "abc123",
    "username": "john_doe",
    "content": "Updated message content",
    "timestamp": "2024-04-16T10:30:00Z",
    "type": "user",
    "updatedAt": "2024-04-16T11:00:00Z"
  }
}
```

---

## Error Handling

All error responses follow this format:

```json
{
  "error": "Error description"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (invalid parameters)
- `404` - Not Found
- `500` - Server Error

---

## Usage Examples

### JavaScript/TypeScript

#### Fetch all messages
```typescript
const response = await fetch('/api/chat?action=messages');
const data = await response.json();
console.log(data.messages);
```

#### Add a message
```typescript
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'add-message',
    message: {
      username: 'john_doe',
      content: 'Hello!'
    }
  })
});
const data = await response.json();
console.log(data.message);
```

#### Use the React Hook
```typescript
import { useChatAPI } from '@/hooks/useChatAPI';

function MyComponent() {
  const { fetchMessages, addMessage, loading, error } = useChatAPI();

  const handleFetch = async () => {
    const result = await fetchMessages();
    console.log(result.messages);
  };

  const handleAdd = async () => {
    const result = await addMessage({
      username: 'john_doe',
      content: 'Hello!'
    });
    console.log(result.message);
  };

  return (
    <div>
      {error && <p>Error: {error}</p>}
      {loading && <p>Loading...</p>}
      <button onClick={handleFetch}>Fetch Messages</button>
      <button onClick={handleAdd}>Add Message</button>
    </div>
  );
}
```

---

## Notes

- This API uses in-memory storage for demo purposes. In production, implement a database.
- All timestamps are in ISO 8601 format (UTC).
- User IDs and message IDs are automatically generated.
- For production use, add authentication and authorization checks.
