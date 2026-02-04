import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel, Content } from '@google/generative-ai';
import { Config } from '../../config/env.validation';

export interface ChatMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface StreamChunk {
  text: string;
  done: boolean;
}

@Injectable()
export class GeminiService implements OnModuleInit {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor(private configService: ConfigService<Config, true>) {}

  onModuleInit() {
    const apiKey = this.configService.get('GEMINI_API_KEY');
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  async generateText(prompt: string): Promise<string> {
    const result = await this.model.generateContent(prompt);
    const response = result.response;
    return response.text();
  }

  async *streamText(prompt: string): AsyncGenerator<StreamChunk> {
    const result = await this.model.generateContentStream(prompt);
    
    for await (const chunk of result.stream) {
      const text = chunk.text();
      yield { text, done: false };
    }
    
    yield { text: '', done: true };
  }

  async chat(history: ChatMessage[], message: string): Promise<string> {
    const chat = this.model.startChat({
      history: history as Content[],
    });

    const result = await chat.sendMessage(message);
    const response = result.response;
    return response.text();
  }

  async *chatStream(
    history: ChatMessage[],
    message: string,
  ): AsyncGenerator<StreamChunk> {
    const chat = this.model.startChat({
      history: history as Content[],
    });

    const result = await chat.sendMessageStream(message);
    
    for await (const chunk of result.stream) {
      const text = chunk.text();
      yield { text, done: false };
    }
    
    yield { text: '', done: true };
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const embeddingModel = this.genAI.getGenerativeModel({
      model: 'text-embedding-004',
    });

    const result = await embeddingModel.embedContent(text);
    return result.embedding.values;
  }

  async batchEmbeddings(texts: string[]): Promise<number[][]> {
    const embeddingModel = this.genAI.getGenerativeModel({
      model: 'text-embedding-004',
    });

    const results = await Promise.all(
      texts.map((text) => embeddingModel.embedContent(text)),
    );

    return results.map((r) => r.embedding.values);
  }
}
