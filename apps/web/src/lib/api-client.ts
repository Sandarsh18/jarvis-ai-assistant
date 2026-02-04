import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Add JWT token to requests
    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });
  }

  // Auth endpoints
  async register(email: string, name: string, password: string) {
    const response = await this.client.post('/auth/register', { email, name, password });
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  // Chat endpoints
  async createConversation(userId: string, title?: string) {
    const response = await this.client.post('/chat/conversations', { userId, title });
    return response.data;
  }

  async getUserConversations(userId: string) {
    const response = await this.client.get(`/chat/conversations/${userId}`);
    return response.data;
  }

  async getConversation(conversationId: string) {
    const response = await this.client.get(`/chat/conversations/${conversationId}/messages`);
    return response.data;
  }

  async sendMessage(conversationId: string, content: string, metadata?: Record<string, any>) {
    const response = await this.client.post('/chat/message', {
      conversationId,
      content,
      metadata,
    });
    return response.data;
  }

  async deleteConversation(conversationId: string) {
    await this.client.delete(`/chat/conversations/${conversationId}`);
  }

  // Streaming chat
  createStreamingChat(message: string, userId: string, useRag: boolean = false): EventSource {
    const params = new URLSearchParams({
      message,
      userId,
      useRag: useRag.toString(),
    });
    
    return new EventSource(`${API_URL}/chat/stream?${params}`);
  }
}

export const apiClient = new ApiClient();
