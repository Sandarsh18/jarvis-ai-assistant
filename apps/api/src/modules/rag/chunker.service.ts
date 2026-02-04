import { Injectable } from '@nestjs/common';

export interface Chunk {
  text: string;
  index: number;
}

@Injectable()
export class ChunkerService {
  /**
   * Split text into chunks with overlap for better context preservation
   */
  chunkText(
    text: string,
    chunkSize: number = 1000,
    overlap: number = 200,
  ): Chunk[] {
    const chunks: Chunk[] = [];
    const sentences = this.splitIntoSentences(text);
    
    let currentChunk = '';
    let currentIndex = 0;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      
      if ((currentChunk + sentence).length > chunkSize && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.trim(),
          index: currentIndex++,
        });
        
        // Create overlap by including last few sentences
        const overlapText = this.getOverlapText(currentChunk, overlap);
        currentChunk = overlapText + sentence;
      } else {
        currentChunk += sentence;
      }
    }

    // Add final chunk
    if (currentChunk.trim().length > 0) {
      chunks.push({
        text: currentChunk.trim(),
        index: currentIndex,
      });
    }

    return chunks;
  }

  private splitIntoSentences(text: string): string[] {
    // Simple sentence splitter (can be enhanced with NLP library)
    return text
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.trim().length > 0)
      .map((s) => s + ' ');
  }

  private getOverlapText(text: string, overlapSize: number): string {
    if (text.length <= overlapSize) return text;
    const lastPart = text.slice(-overlapSize);
    // Try to start from a sentence boundary
    const sentenceStart = lastPart.search(/[.!?]\s+/);
    if (sentenceStart !== -1) {
      return lastPart.slice(sentenceStart + 2);
    }
    return lastPart;
  }
}
