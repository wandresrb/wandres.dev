import { createHash } from 'node:crypto';

function etagDe(buffer) {
  const hash = createHash('sha256').update(buffer).digest('base64url');
  return `"${hash.slice(0, 27)}"`;    // 27 caracteres bastan de sobra
}
