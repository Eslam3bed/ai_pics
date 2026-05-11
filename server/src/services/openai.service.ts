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
      return this.editImage(prompt, referenceImage);
    }
    return this.generateImage(prompt);
  }

  private async editImage(prompt: string, referenceImage: Buffer): Promise<Buffer> {
    // Try gpt-image-1 first (best quality)
    try {
      const file = await OpenAI.toFile(referenceImage, 'reference.png', { type: 'image/png' });
      const response = await this.client.images.edit({
        model: 'gpt-image-1' as 'dall-e-2',
        image: file,
        prompt,
        size: '1024x1024',
      });
      const b64 = response.data?.[0]?.b64_json;
      if (b64) return Buffer.from(b64, 'base64');
      const url = response.data?.[0]?.url;
      if (url) return this.fetchImageUrl(url);
    } catch (err) {
      console.log('[openai] gpt-image-1 edit failed, falling back to dall-e-2:', (err as Error).message?.slice(0, 100));
    }

    // Fallback: dall-e-2 edit
    const file = await OpenAI.toFile(referenceImage, 'reference.png', { type: 'image/png' });
    const response = await this.client.images.edit({
      model: 'dall-e-2',
      image: file,
      prompt,
      size: '1024x1024',
    });

    const url = response.data?.[0]?.url;
    if (url) return this.fetchImageUrl(url);
    const b64 = response.data?.[0]?.b64_json;
    if (b64) return Buffer.from(b64, 'base64');
    throw new Error('No image data returned from OpenAI edit');
  }

  private async generateImage(prompt: string): Promise<Buffer> {
    // dall-e-3 with HD quality — use 1024x1024 for flexibility (prompt controls aspect ratio)
    const response = await this.client.images.generate({
      model: 'dall-e-3',
      prompt,
      size: '1024x1024',
      quality: 'hd',
      response_format: 'b64_json',
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) throw new Error('No image data returned from OpenAI generate');
    return Buffer.from(b64, 'base64');
  }

  private async fetchImageUrl(url: string): Promise<Buffer> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
}
