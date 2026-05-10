import { VertexAI } from '@google-cloud/vertexai';
import { config } from '../config.js';
import type { ImageProvider } from './provider.factory.js';

export class GeminiService implements ImageProvider {
  private vertexAI: VertexAI;

  constructor() {
    const projectId = config.geminiProjectId;
    if (!projectId) {
      throw new Error('GEMINI_PROJECT_ID is required for Gemini provider');
    }

    // Uses Application Default Credentials (ADC) automatically
    // No API key needed - just run `gcloud auth application-default login`
    this.vertexAI = new VertexAI({
      project: projectId,
      location: 'us-central1',
    });
  }

  async generate(prompt: string, referenceImage?: Buffer): Promise<Buffer> {
    const model = this.vertexAI.getGenerativeModel({
      model: 'gemini-2.5-flash-image',
    });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: 'image/png',
          data: referenceImage.toString('base64'),
        },
      });
    }

    parts.push({ text: prompt });

    const response = await model.generateContent({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT'],
      } as Record<string, unknown>,
    });

    const candidates = response.response?.candidates;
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
