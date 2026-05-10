import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR } from '../config.js';

export function keyToFilePath(key: string): string {
  return path.join(UPLOAD_DIR, key);
}

export function keyToUrl(key: string): string {
  return `/api/upload/serve/${key}`;
}

export async function saveFile(
  key: string,
  buffer: Buffer,
  _contentType?: string,
): Promise<string> {
  const filePath = keyToFilePath(key);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
  return keyToUrl(key);
}

export async function readFile(key: string): Promise<Buffer> {
  const filePath = keyToFilePath(key);
  return fs.readFile(filePath);
}

export async function fileExists(key: string): Promise<boolean> {
  try {
    await fs.access(keyToFilePath(key));
    return true;
  } catch {
    return false;
  }
}
