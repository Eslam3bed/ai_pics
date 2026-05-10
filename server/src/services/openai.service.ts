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
      // Use images.edit with a reference image
      const file = await OpenAI.toFile(referenceImage, 'reference.png', { type: 'image/png' });

      const response = await this.client.images.edit({
        model: 'gpt-image-1',
        image: file,
        prompt,
        response_format: 'b64_json',
      });

      const b64 = response.data?.[0]?.b64_json;
      if (!b64) {
        throw new Error('No image data returned from OpenAI images.edit');
      }
      return Buffer.from(b64, 'base64');
    } else {
      // Text-to-image generation
      const response = await this.client.images.generate({
        model: 'gpt-image-1',
        prompt,
        response_format: 'b64_json',
      });

      const b64 = response.data?.[0]?.b64_json;
      if (!b64) {
        throw new Error('No image data returned from OpenAI images.generate');
      }
      return Buffer.from(b64, 'base64');
    }
  }
}
