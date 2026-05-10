import { config } from '../config.js';

export interface ImageProvider {
  generate(prompt: string, referenceImage?: Buffer): Promise<Buffer>;
}

export async function getProvider(): Promise<ImageProvider> {
  if (config.aiProvider === 'openai') {
    const { OpenAIService } = await import('./openai.service.js');
    return new OpenAIService();
  } else if (config.aiProvider === 'gemini') {
    const { GeminiService } = await import('./gemini.service.js');
    return new GeminiService();
  } else {
    throw new Error(`Unknown AI provider: ${config.aiProvider}`);
  }
}
