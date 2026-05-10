import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

type ConfigStatus = {
  valid: boolean;
  errors: string[];
  vars: string[];
};

function validateEnv(): ConfigStatus {
  const errors: string[] = [];
  const vars: string[] = [];

  const provider = process.env.AI_PROVIDER;

  if (!provider) {
    errors.push('AI_PROVIDER is required (openai or gemini)');
  } else {
    vars.push(`AI_PROVIDER=${provider}`);

    if (provider === 'openai') {
      if (!process.env.OPENAI_API_KEY) {
        errors.push('OPENAI_API_KEY is required when AI_PROVIDER=openai');
      } else {
        vars.push('OPENAI_API_KEY=***');
      }
    } else if (provider === 'gemini') {
      // GEMINI_API_KEY is optional — Vertex AI SDK uses ADC (Application Default Credentials)
      // Just run: gcloud auth application-default login
      if (process.env.GEMINI_API_KEY) {
        vars.push('GEMINI_API_KEY=***');
      } else {
        vars.push('GEMINI_API_KEY=(using ADC)');
      }
      if (!process.env.GEMINI_PROJECT_ID) {
        errors.push('GEMINI_PROJECT_ID is required when AI_PROVIDER=gemini');
      } else {
        vars.push(`GEMINI_PROJECT_ID=${process.env.GEMINI_PROJECT_ID}`);
      }
    } else {
      errors.push(`AI_PROVIDER must be "openai" or "gemini", got "${provider}"`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    vars,
  };
}

export const configStatus: ConfigStatus = validateEnv();

export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  aiProvider: process.env.AI_PROVIDER as 'openai' | 'gemini' | undefined,
  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiProjectId: process.env.GEMINI_PROJECT_ID,
  uploadDir: UPLOAD_DIR,
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE ?? String(10 * 1024 * 1024), 10), // 10MB default
};
