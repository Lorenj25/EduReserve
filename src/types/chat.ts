export type User = {
  id: string;
  username: string;
};

export type Message = {
  id: string;
  username: string;
  content: string;
  timestamp: Date | string;
  type: 'user' | 'system';
};

export type ChatHistory = {
  messages: Message[];
  total: number;
  limit: number;
  offset: number;
};
