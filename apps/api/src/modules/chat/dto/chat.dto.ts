import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateConversationDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsOptional()
  title?: string;
}

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class ChatQueryDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsArray()
  @IsOptional()
  conversationHistory?: Array<{ role: string; content: string }>;

  @IsOptional()
  useRag?: boolean;
}
