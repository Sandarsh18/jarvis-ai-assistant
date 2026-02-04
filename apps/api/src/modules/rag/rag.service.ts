import { Injectable } from '@nestjs/common';
import { GeminiService } from '../ai/gemini.service';
import { PineconeService, VectorMetadata, QueryResult } from './pinecone.service';
import { ChunkerService, Chunk } from './chunker.service';
import { PrismaService } from '../../common/prisma.service';
import { v4 as uuidv4 } from 'uuid';

export interface IngestDocumentParams {
  userId: string;
  filename: string;
  content: string;
  mimeType: string;
  metadata?: Record<string, any>;
}

export interface RetrievalResult {
  chunks: Array<{
    text: string;
    score: number;
    documentId: string;
    filename?: string;
  }>;
  context: string;
}

@Injectable()
export class RagService {
  constructor(
    private geminiService: GeminiService,
    private pineconeService: PineconeService,
    private chunkerService: ChunkerService,
    private prismaService: PrismaService,
  ) {}

  /**
   * Ingest document: chunk, embed, and store in Pinecone + DB
   */
  async ingestDocument(params: IngestDocumentParams): Promise<string> {
    const { userId, filename, content, mimeType, metadata } = params;

    // 1. Chunk the document
    const chunks = this.chunkerService.chunkText(content);

    // 2. Generate embeddings
    const embeddings = await this.geminiService.batchEmbeddings(
      chunks.map((c) => c.text),
    );

    // 3. Create document record
    const document = await this.prismaService.document.create({
      data: {
        userId,
        filename,
        content,
        mimeType,
        vectorIds: [],
        metadata: metadata || {},
      },
    });

    // 4. Upsert to Pinecone
    const vectorIds: string[] = [];
    const vectors = chunks.map((chunk, idx) => {
      const vectorId = `${document.id}_chunk_${chunk.index}`;
      vectorIds.push(vectorId);
      
      return {
        id: vectorId,
        values: embeddings[idx],
        metadata: {
          documentId: document.id,
          userId,
          chunkIndex: chunk.index,
          text: chunk.text,
          filename,
          ...metadata,
        } as VectorMetadata,
      };
    });

    await this.pineconeService.upsertVectors(vectors);

    // 5. Update document with vector IDs
    await this.prismaService.document.update({
      where: { id: document.id },
      data: { vectorIds },
    });

    return document.id;
  }

  /**
   * Retrieve relevant chunks for a query
   */
  async retrieve(
    query: string,
    userId: string,
    topK: number = 5,
  ): Promise<RetrievalResult> {
    // 1. Generate query embedding
    const queryEmbedding = await this.geminiService.generateEmbedding(query);

    // 2. Query Pinecone
    const results = await this.pineconeService.queryVectors(
      queryEmbedding,
      topK,
      { userId },
    );

    // 3. Format results
    const chunks = results.map((r) => ({
      text: r.metadata.text,
      score: r.score,
      documentId: r.metadata.documentId,
      filename: r.metadata.filename,
    }));

    // 4. Combine into context
    const context = chunks.map((c, idx) => `[${idx + 1}] ${c.text}`).join('\n\n');

    return { chunks, context };
  }

  /**
   * Delete document and its vectors
   */
  async deleteDocument(documentId: string): Promise<void> {
    const document = await this.prismaService.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    // Delete from Pinecone
    if (document.vectorIds.length > 0) {
      await this.pineconeService.deleteVectors(document.vectorIds);
    }

    // Delete from DB
    await this.prismaService.document.delete({
      where: { id: documentId },
    });
  }
}
