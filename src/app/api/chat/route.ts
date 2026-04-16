import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for demo purposes
// In production, use a database
const chatMessages: Map<string, any> = new Map();
const chatUsers: Map<string, any> = new Map();

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const action = searchParams.get('action');

  // Get all messages
  if (action === 'messages') {
    const messages = Array.from(chatMessages.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    return NextResponse.json({ messages });
  }

  // Get all users
  if (action === 'users') {
    const users = Array.from(chatUsers.values());
    return NextResponse.json({ users, count: users.length });
  }

  // Get message history with pagination
  if (action === 'history') {
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    const messages = Array.from(chatMessages.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(offset, offset + limit);

    return NextResponse.json({
      messages,
      total: chatMessages.size,
      limit,
      offset,
    });
  }

  // Get user details
  if (action === 'user') {
    const userId = searchParams.get('id');
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const user = chatUsers.get(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  }

  return NextResponse.json(
    { error: 'Invalid action' },
    { status: 400 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, message, user } = body;

    // Add a new message
    if (action === 'add-message') {
      if (!message || !message.content || !message.username) {
        return NextResponse.json(
          { error: 'Missing required fields: content and username' },
          { status: 400 }
        );
      }

      const msg = {
        id: Math.random().toString(36).substr(2, 9),
        ...message,
        timestamp: new Date().toISOString(),
        type: 'user',
      };

      chatMessages.set(msg.id, msg);
      return NextResponse.json({ message: msg }, { status: 201 });
    }

    // Register a user
    if (action === 'register-user') {
      if (!user || !user.username) {
        return NextResponse.json(
          { error: 'Missing required field: username' },
          { status: 400 }
        );
      }

      const userData = {
        id: Math.random().toString(36).substr(2, 9),
        ...user,
        joinedAt: new Date().toISOString(),
      };

      chatUsers.set(userData.id, userData);
      return NextResponse.json({ user: userData }, { status: 201 });
    }

    // Clear all messages (admin)
    if (action === 'clear-messages') {
      const beforeCount = chatMessages.size;
      chatMessages.clear();
      return NextResponse.json({
        message: `Cleared ${beforeCount} messages`,
        cleared: beforeCount,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, messageId, userId } = body;

    // Delete a message
    if (action === 'delete-message') {
      if (!messageId) {
        return NextResponse.json(
          { error: 'Message ID is required' },
          { status: 400 }
        );
      }

      const exists = chatMessages.has(messageId);
      if (!exists) {
        return NextResponse.json(
          { error: 'Message not found' },
          { status: 404 }
        );
      }

      chatMessages.delete(messageId);
      return NextResponse.json({ message: 'Message deleted successfully' });
    }

    // Remove a user
    if (action === 'remove-user') {
      if (!userId) {
        return NextResponse.json(
          { error: 'User ID is required' },
          { status: 400 }
        );
      }

      const exists = chatUsers.has(userId);
      if (!exists) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      chatUsers.delete(userId);
      return NextResponse.json({ message: 'User removed successfully' });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, messageId, updates } = body;

    // Update a message
    if (action === 'update-message') {
      if (!messageId) {
        return NextResponse.json(
          { error: 'Message ID is required' },
          { status: 400 }
        );
      }

      const message = chatMessages.get(messageId);
      if (!message) {
        return NextResponse.json(
          { error: 'Message not found' },
          { status: 404 }
        );
      }

      const updated = {
        ...message,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      chatMessages.set(messageId, updated);
      return NextResponse.json({ message: updated });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
