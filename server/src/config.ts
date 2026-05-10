import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

interface EnvVarInfo {
  name: string;
  required: boolean;
  set: boolean;
  description: string;
  default?: string;
}

interface ConfigStatus {
  valid: boolean;
  errors: string[];
  vars: EnvVarInfo[];
}

function validateEnv(): ConfigStatus {
  const errors: string[] = [];
  const vars: EnvVarInfo[] = [];
  const provider = process.env.AI_PROVIDER;

  vars.push({
    name: 'AI_PROVIDER',
    required: true,
    set: !!provider,
    description: 'AI provider: "openai" or "gemini"',
  });

  if (!provider) {
    errors.push('AI_PROVIDER is required. Set it to "openai" or "gemini" in your .env file.');
  } else if (provider === 'openai') {
    const hasKey = !!process.env.OPENAI_API_KEY;
    vars.push({
      name: 'OPENAI_API_KEY',
      required: true,
      set: hasKey,
      description: 'OpenAI API key (required when AI_PROVIDER=openai)',
    });
    if (!hasKey) {
      errors.push('OPENAI_API_KEY is required when AI_PROVIDER=openai.');
    }
  } else if (provider === 'gemini') {
    vars.push({
      name: 'GEMINI_API_KEY',
      required: false,
      set: !!process.env.GEMINI_API_KEY,
      description: 'Google Gemini API key (optional — Vertex AI SDK uses ADC)',
    });
    const hasProject = !!process.env.GEMINI_PROJECT_ID;
    vars.push({
      name: 'GEMINI_PROJECT_ID',
      required: true,
      set: hasProject,
      description: 'Google Cloud project ID (required when AI_PROVIDER=gemini)',
    });
    if (!hasProject) {
      errors.push('GEMINI_PROJECT_ID is required when AI_PROVIDER=gemini.');
    }
  } else {
    errors.push(`AI_PROVIDER must be "openai" or "gemini", got "${provider}".`);
  }

  // Optional vars
  vars.push(
    { name: 'PORT', required: false, set: !!process.env.PORT, description: 'Server port', default: '3001' },
    { name: 'IMAGE_RESOLUTION', required: false, set: !!process.env.IMAGE_RESOLUTION, description: 'Output image resolution in px', default: '720' },
    { name: 'UPLOAD_DIR', required: false, set: !!process.env.UPLOAD_DIR, description: 'Image storage directory', default: './uploads' },
    { name: 'MAX_FILE_SIZE_MB', required: false, set: !!process.env.MAX_FILE_SIZE_MB, description: 'Max upload file size in MB', default: '20' },
  );

  return { valid: errors.length === 0, errors, vars };
}

export const configStatus: ConfigStatus = validateEnv();

export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  aiProvider: process.env.AI_PROVIDER as 'openai' | 'gemini' | undefined,
  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiProjectId: process.env.GEMINI_PROJECT_ID,
  uploadDir: UPLOAD_DIR,
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE_MB ?? '20', 10) * 1024 * 1024,
};
