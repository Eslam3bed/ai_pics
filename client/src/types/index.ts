export interface Template {
  id: number;
  name: string;
  category: string;
  ratio: string;
  thumbnail: string | null;
  prompt: string;
  suggestions: string[];
  builtIn: boolean;
}

export interface VariantUrls {
  '1px': string;
  '10kb': string;
  '100kb': string;
  '720p': string;
  original: string;
}

export interface GenerateResult {
  id: string;
  imageUrl: string;
  variants: VariantUrls;
  prompt: string;
  templateId: number | null;
  createdAt: string;
}

export interface HistoryItem extends GenerateResult {}

export interface HealthStatus {
  status: 'ok' | 'misconfigured';
  errors: string[];
  envFile: string;
  vars: Array<{
    name: string;
    required: boolean;
    set: boolean;
    description: string;
    default?: string;
  }>;
}
