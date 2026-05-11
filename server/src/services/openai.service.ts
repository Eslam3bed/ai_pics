import OpenAI from 'openai';
import { config } from '../config.js';
import type { ImageProvider } from './provider.factory.js';

export class OpenAIService implements ImageProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: config.openaiApiKey });
  }

  async generate(prompt: string, referenceImage?: Buffer): Promise<Buffer> {
    if (referenceImage) {
      // dall-e-2 supports images.edit with a reference image
      const file = await OpenAI.toFile(referenceImage, 'reference.png', { type: 'image/png' });

      try {
        // Try gpt-image-1 first (best quality, supports edit)
        const response = await this.client.images.edit({
          model: 'gpt-image-1',
          image: file,
          prompt,
          size: '1024x1536',
          quality: 'high',
          response_format: 'b64_json',
        } as Parameters<typeof this.client.images.edit>[0]);

        const b64 = response.data?.[0]?.b64_json;
        if (b64) return Buffer.from(b64, 'base64');
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!msg.includes('Invalid value') && !msg.includes('does not exist')) throw err;
        // Fall through to dall-e-2
      }

      // Fallback: dall-e-2 edit (supports reference images, max 1024x1024)
      const file2 = await OpenAI.toFile(referenceImage, 'reference.png', { type: 'image/png' });
      const response = await this.client.images.edit({
        model: 'dall-e-2',
        image: file2,
        prompt,
        size: '1024x1024',
        response_format: 'b64_json',
      });

      const b64 = response.data?.[0]?.b64_json;
      if (!b64) throw new Error('No image data returned from OpenAI images.edit');
      return Buffer.from(b64, 'base64');
    }

    // No reference image — text-to-image generation
    try {
      // Try gpt-image-1 first (best quality)
      const response = await this.client.images.generate({
        model: 'gpt-image-1',
        prompt,
        size: '1024x1536',
        quality: 'high',
        response_format: 'b64_json',
      } as Parameters<typeof this.client.images.generate>[0]);

      const b64 = response.data?.[0]?.b64_json;
      if (b64) return Buffer.from(b64, 'base64');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('Invalid value') && !msg.includes('does not exist')) throw err;
      // Fall through to dall-e-3
    }

    // Fallback: dall-e-3 (HD quality, best on standard keys)
    const response = await this.client.images.generate({
      model: 'dall-e-3',
      prompt,
      size: '1024x1792',
      quality: 'hd',
      response_format: 'b64_json',
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) throw new Error('No image data returned from OpenAI images.generate');
    return Buffer.from(b64, 'base64');
  }
}
