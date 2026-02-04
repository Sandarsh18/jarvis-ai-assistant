import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { PineconeService } from './pinecone.service';
import { ChunkerService } from './chunker.service';
import { RagService } from './rag.service';

@Module({
  imports: [AiModule],
  providers: [PineconeService, ChunkerService, RagService],
  exports: [RagService, PineconeService],
})
export class RagModule {}
