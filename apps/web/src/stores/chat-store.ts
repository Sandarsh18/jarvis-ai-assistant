import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface ChatState {
  userId: string;
  conversations: Conversation[];
  currentConversationId: string | null;
  isStreaming: boolean;
  streamingMessage: string;
  
  setUserId: (userId: string) => void;
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  setCurrentConversation: (id: string | null) => void;
  updateConversation: (id: string, data: Partial<Conversation>) => void;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setStreaming: (isStreaming: boolean) => void;
  appendStreamingText: (text: string) => void;
  clearStreamingMessage: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      userId: 'default-user',
      conversations: [],
      currentConversationId: null,
      isStreaming: false,
      streamingMessage: '',

      setUserId: (userId) => set({ userId }),
      
      setConversations: (conversations) => set({ conversations }),
      
      addConversation: (conversation) =>
        set((state) => ({
          conversations: [conversation, ...state.conversations],
        })),
      
      setCurrentConversation: (id) => set({ currentConversationId: id }),
      
      updateConversation: (id, data) =>
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id ? { ...conv, ...data } : conv
          ),
        })),
      
      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((conv) => conv.id !== id),
          currentConversationId:
            state.currentConversationId === id ? null : state.currentConversationId,
        })),
      
      addMessage: (conversationId, message) =>
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? { ...conv, messages: [...conv.messages, message] }
              : conv
          ),
        })),
      
      setStreaming: (isStreaming) => set({ isStreaming }),
      
      appendStreamingText: (text) =>
        set((state) => ({
          streamingMessage: state.streamingMessage + text,
        })),
      
      clearStreamingMessage: () => set({ streamingMessage: '' }),
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        userId: state.userId,
        currentConversationId: state.currentConversationId,
      }),
    }
  )
);
