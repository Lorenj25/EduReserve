'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircle, Loader2 } from 'lucide-react';

type User = {
  id: string;
  username: string;
}

type Message = {
  id: string;
  username: string;
  content: string;
  timestamp: Date | string;
  type: 'user' | 'system';
}

type SocketType = Socket<any, any>

export default function SocketDemo() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [username, setUsername] = useState('');
  const [isUsernameSet, setIsUsernameSet] = useState(false);
  const [socket, setSocket] = useState<SocketType | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Connect to websocket server
    // Never use PORT in the URL, alyways use XTransformPort
    // DO NOT change the path, it is used by Caddy to forward the request to the correct port
    setIsConnecting(true);
    setError(null);
    
    const socketInstance = io('/?XTransformPort=3003', {
      transports: ['websocket', 'polling'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000
    });

    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (err: Error) => {
      setError(`Connection error: ${err.message}`);
      setIsConnecting(false);
    });

    socketInstance.on('error', (err: any) => {
      setError(`Socket error: ${typeof err === 'string' ? err : err?.message || 'Unknown error'}`);
    });

    socketInstance.on('message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });

    socketInstance.on('user-joined', (data: { user: User; message: Message }) => {
      setMessages(prev => [...prev, data.message]);
      setUsers(prev => {
        if (!prev.find(u => u.id === data.user.id)) {
          return [...prev, data.user];
        }
        return prev;
      });
    });

    socketInstance.on('user-left', (data: { user: User; message: Message }) => {
      setMessages(prev => [...prev, data.message]);
      setUsers(prev => prev.filter(u => u.id !== data.user.id));
    });

    socketInstance.on('users-list', (data: { users: User[] }) => {
      setUsers(data.users);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const handleJoin = () => {
    if (socket && username.trim() && isConnected) {
      socket.emit('join', { username: username.trim() });
      setIsUsernameSet(true);
    }
  };

  const sendMessage = () => {
    if (socket && inputMessage.trim() && username.trim()) {
      socket.emit('message', {
        content: inputMessage.trim(),
        username: username.trim()
      });
      setInputMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Main chat card */}
        <div className="md:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                WebSocket Chat Demo
                <span className={`text-sm px-3 py-1 rounded flex items-center gap-2 ${
                  isConnecting ? 'bg-yellow-100 text-yellow-800' :
                  isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {isConnecting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Connecting...
                    </>
                  ) : isConnected ? (
                    <span>✓ Connected</span>
                  ) : (
                    <span>✗ Disconnected</span>
                  )}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-100 text-red-800 rounded-md border border-red-300">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {!isUsernameSet ? (
                <div className="space-y-2">
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleJoin();
                      }
                    }}
                    placeholder="Enter your username..."
                    disabled={!isConnected || isConnecting}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleJoin}
                    disabled={!isConnected || !username.trim() || isConnecting}
                    className="w-full"
                  >
                    Join Chat
                  </Button>
                </div>
              ) : (
                <>
                  <ScrollArea className="h-80 w-full border rounded-md p-4">
                    <div className="space-y-2">
                      {messages.length === 0 ? (
                        <p className="text-gray-500 text-center">No messages yet</p>
                      ) : (
                        messages.map((msg) => (
                          <div key={msg.id} className="border-b pb-2 last:border-b-0">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className={`text-sm font-medium ${msg.type === 'system'
                                    ? 'text-blue-600 italic'
                                    : 'text-gray-700'
                                  }`}>
                                  {msg.username}
                                </p>
                                <p className={`${msg.type === 'system'
                                    ? 'text-blue-500 italic'
                                    : 'text-gray-900'
                                  }`}>
                                  {msg.content}
                                </p>
                              </div>
                              <span className="text-xs text-gray-500">
                                {new Date(msg.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>

                  <div className="flex space-x-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      disabled={!isConnected}
                      className="flex-1"
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={!isConnected || !inputMessage.trim()}
                    >
                      Send
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Users sidebar */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Users <span className="text-gray-500 text-sm font-normal">({users.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-2">
                  {users.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">No users online</p>
                  ) : (
                    users.map((user) => (
                      <div key={user.id} className="p-2 bg-gray-100 rounded text-sm hover:bg-gray-200 transition">
                        <p className="font-medium text-gray-800">{user.username}</p>
                        <p className="text-xs text-gray-500">{user.id.slice(0, 8)}...</p>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
