import { GoogleGenerativeAI, type Part, type Content } from '@google/generative-ai';
import { config } from '../config.js';
import type { ImageProvider } from './provider.factory.js';

export class GeminiService implements ImageProvider {
  private genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(config.geminiApiKey!);
  }

  async generate(prompt: string, referenceImage?: Buffer): Promise<Buffer> {
    const model = this.genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
    });

    const parts: Part[] = [];

    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: 'image/png',
          data: referenceImage.toString('base64'),
        },
      });
    }

    parts.push({ text: prompt });

    const contents: Content[] = [{ role: 'user', parts }];

    const generationConfig = {
      responseModalities: ['image', 'text'],
    };

    // @ts-expect-error responseModalities is not yet typed in the SDK
    const response = await model.generateContent({ contents, generationConfig });

    const candidates = response.response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error('No candidates returned from Gemini');
    }

    const responseParts = candidates[0].content?.parts ?? [];
    for (const part of responseParts) {
      if (part.inlineData?.data) {
        return Buffer.from(part.inlineData.data, 'base64');
      }
    }

    throw new Error('No image data found in Gemini response');
  }
}
