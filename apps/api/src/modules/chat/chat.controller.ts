import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Observable, from } from 'rxjs';
import { ChatService } from './chat.service';
import { CreateConversationDto, SendMessageDto, ChatQueryDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('chat')
@UseGuards(ThrottlerGuard, JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  async createConversation(@Body() dto: CreateConversationDto) {
    return this.chatService.createConversation(dto.userId, dto.title);
  }

  @Get('conversations/:userId')
  async getUserConversations(@Param('userId') userId: string) {
    return this.chatService.getUserConversations(userId);
  }

  @Get('conversations/:id/messages')
  async getConversation(@Param('id') id: string) {
    return this.chatService.getConversation(id);
  }

  @Delete('conversations/:id')
  async deleteConversation(@Param('id') id: string) {
    return this.chatService.deleteConversation(id);
  }

  @Post('message')
  async sendMessage(@Body() dto: SendMessageDto) {
    return this.chatService.chat(
      dto.conversationId,
      dto.content,
      dto.metadata?.useRag || false,
    );
  }

  @Sse('stream')
  streamChat(@Query() query: ChatQueryDto): Observable<MessageEvent> {
    const useRag = query.useRag === true || String(query.useRag) === 'true';

    return new Observable((subscriber) => {
      (async () => {
        try {
          // Create or get conversation
          const conversation = await this.chatService.createConversation(
            query.userId,
          );

          for await (const chunk of this.chatService.chatStream(
            conversation.id,
            query.message,
            useRag,
          )) {
            subscriber.next({
              data: JSON.stringify({ text: chunk }),
            } as MessageEvent);
          }

          subscriber.next({
            data: JSON.stringify({ done: true, conversationId: conversation.id }),
          } as MessageEvent);
          subscriber.complete();
        } catch (error) {
          subscriber.error(error);
        }
      })();
    });
  }
}
