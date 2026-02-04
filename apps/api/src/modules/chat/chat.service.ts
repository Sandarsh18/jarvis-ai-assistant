import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { GeminiService, ChatMessage } from '../ai/gemini.service';
import { RagService } from '../rag/rag.service';

export interface ChatResponse {
  conversationId: string;
  messageId: string;
  content: string;
  role: 'user' | 'assistant';
}

@Injectable()
export class ChatService {
  constructor(
    private prismaService: PrismaService,
    private geminiService: GeminiService,
    private ragService: RagService,
  ) {}

  async createConversation(userId: string, title?: string) {
    return this.prismaService.conversation.create({
      data: {
        userId,
        title: title || 'New Conversation',
      },
    });
  }

  async getConversation(conversationId: string) {
    return this.prismaService.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async getUserConversations(userId: string) {
    return this.prismaService.conversation.findMany({
      where: { userId },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async deleteConversation(conversationId: string) {
    return this.prismaService.conversation.delete({
      where: { id: conversationId },
    });
  }

  async saveMessage(
    conversationId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    metadata?: Record<string, any>,
  ) {
    return this.prismaService.message.create({
      data: {
        conversationId,
        role,
        content,
        metadata: metadata || {},
      },
    });
  }

  async chat(
    conversationId: string,
    userMessage: string,
    useRag: boolean = false,
  ): Promise<ChatResponse> {
    // 1. Save user message
    const userMsg = await this.saveMessage(conversationId, 'user', userMessage);

    // 2. Get conversation history
    const conversation = await this.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // 3. Build chat history
    const history: ChatMessage[] = conversation.messages
      .filter((m) => m.id !== userMsg.id)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

    // 4. RAG enhancement (if enabled)
    let enhancedMessage = userMessage;
    if (useRag) {
      const retrieval = await this.ragService.retrieve(
        userMessage,
        conversation.userId,
        3,
      );
      
      if (retrieval.chunks.length > 0) {
        enhancedMessage = `Context from documents:\n${retrieval.context}\n\nUser question: ${userMessage}`;
      }
    }

    // 5. Generate AI response
    const aiResponse = await this.geminiService.chat(history, enhancedMessage);

    // 6. Save assistant message
    const assistantMsg = await this.saveMessage(
      conversationId,
      'assistant',
      aiResponse,
      useRag ? { ragUsed: true } : {},
    );

    return {
      conversationId,
      messageId: assistantMsg.id,
      content: aiResponse,
      role: 'assistant',
    };
  }

  async *chatStream(
    conversationId: string,
    userMessage: string,
    useRag: boolean = false,
  ): AsyncGenerator<string> {
    // 1. Save user message
    await this.saveMessage(conversationId, 'user', userMessage);

    // 2. Get conversation history
    const conversation = await this.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // 3. Build chat history
    const history: ChatMessage[] = conversation.messages
      .slice(0, -1)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

    // 4. RAG enhancement (if enabled)
    let enhancedMessage = userMessage;
    if (useRag) {
      const retrieval = await this.ragService.retrieve(
        userMessage,
        conversation.userId,
        3,
      );
      
      if (retrieval.chunks.length > 0) {
        enhancedMessage = `Context:\n${retrieval.context}\n\nQuestion: ${userMessage}`;
      }
    }

    // 5. Stream AI response
    let fullResponse = '';
    for await (const chunk of this.geminiService.chatStream(history, enhancedMessage)) {
      if (!chunk.done) {
        fullResponse += chunk.text;
        yield chunk.text;
      }
    }

    // 6. Save complete assistant message
    await this.saveMessage(
      conversationId,
      'assistant',
      fullResponse,
      useRag ? { ragUsed: true } : {},
    );
  }
}
