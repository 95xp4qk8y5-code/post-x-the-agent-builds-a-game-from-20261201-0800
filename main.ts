import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_URL_RE = /^https:\/\/(?:(?:www\.|mobile\.)?(?:x|twitter)\.com)\/[A-Za-z0-9_]{1,15}\/status\/[0-9]{1,25}$/;

function loadValidatedPost(botDir: string): string {
  const sourcePath = join(botDir, 'POST.json');
  const rawBytes = readFileSync(sourcePath);
  if (rawBytes.byteLength === 0 || rawBytes.byteLength > 16384) {
    throw new Error(`POST.json size ${rawBytes.byteLength} out of bounds (1..16384 bytes)`);
  }

  const parsed = JSON.parse(rawBytes.toString('utf8')) as Record<string, unknown>;
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('POST.json root must be a JSON object');
  }

  const postUrl = parsed.url;
  if (typeof postUrl !== 'string' || !POST_URL_RE.test(postUrl)) {
    throw new Error(`Invalid X post status URL in POST.json: ${String(postUrl)}`);
  }

  return `${JSON.stringify({ url: postUrl }, null, 2)}\n`;
}

function main(): void {
  const canonicalJson = loadValidatedPost(BOT_DIR);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, 'POST.json'), canonicalJson, 'utf8');
}

main();
