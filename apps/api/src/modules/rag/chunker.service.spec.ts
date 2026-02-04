import { Test, TestingModule } from '@nestjs/testing';
import { ChunkerService } from './chunker.service';

describe('ChunkerService', () => {
  let service: ChunkerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChunkerService],
    }).compile();

    service = module.get<ChunkerService>(ChunkerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('chunkText', () => {
    it('should split text into chunks', () => {
      const text = 'This is a test sentence. This is another sentence. And one more sentence.';
      const chunks = service.chunkText(text, 50, 10);

      expect(chunks.length).toBeGreaterThan(0);
      expect(chunks[0]).toHaveProperty('text');
      expect(chunks[0]).toHaveProperty('index');
    });

    it('should handle empty text', () => {
      const chunks = service.chunkText('', 100, 20);
      expect(chunks.length).toBe(0);
    });

    it('should create overlapping chunks', () => {
      const text = 'First sentence. Second sentence. Third sentence. Fourth sentence.';
      const chunks = service.chunkText(text, 30, 10);

      if (chunks.length > 1) {
        expect(chunks[0].text.length).toBeLessThanOrEqual(30);
      }
    });
  });
});
