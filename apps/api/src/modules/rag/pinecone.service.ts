import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pinecone } from '@pinecone-database/pinecone';
import { Config } from '../../config/env.validation';

export interface VectorMetadata {
  documentId: string;
  userId: string;
  chunkIndex: number;
  text: string;
  filename?: string;
  [key: string]: any;
}

export interface QueryResult {
  id: string;
  score: number;
  metadata: VectorMetadata;
}

@Injectable()
export class PineconeService implements OnModuleInit {
  private client: Pinecone;
  private indexName: string;

  constructor(private configService: ConfigService<Config, true>) {}

  async onModuleInit() {
    const apiKey = this.configService.get('PINECONE_API_KEY');
    this.indexName = this.configService.get('PINECONE_INDEX');

    this.client = new Pinecone({
      apiKey,
    });
  }

  async upsertVectors(
    vectors: Array<{
      id: string;
      values: number[];
      metadata: VectorMetadata;
    }>,
  ): Promise<void> {
    const index = this.client.index(this.indexName);
    await index.upsert({ records: vectors });
  }

  async queryVectors(
    queryVector: number[],
    topK: number = 5,
    filter?: Record<string, any>,
  ): Promise<QueryResult[]> {
    const index = this.client.index(this.indexName);
    const results = await index.query({
      vector: queryVector,
      topK,
      includeMetadata: true,
      filter,
    });

    return results.matches.map((match) => ({
      id: match.id,
      score: match.score || 0,
      metadata: match.metadata as VectorMetadata,
    }));
  }

  async deleteVectors(ids: string[]): Promise<void> {
    const index = this.client.index(this.indexName);
    await index.deleteMany(ids);
  }

  async deleteByMetadata(filter: Record<string, any>): Promise<void> {
    const index = this.client.index(this.indexName);
    await index.deleteMany({ filter });
  }
}
