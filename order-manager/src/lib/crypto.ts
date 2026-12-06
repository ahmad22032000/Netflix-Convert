import 'server-only';

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * Enkripsi cookie Netflix at-rest (AES-256-GCM).
 *
 * COOKIE_ENCRYPTION_KEY wajib 64 karakter hex (32 byte). Ciphertext, IV, dan
 * auth tag disimpan di kolom terpisah; plaintext tidak pernah ditulis ke DB.
 */

const IV_BYTES = 12;
const HEX_32_BYTES = /^[0-9a-fA-F]{64}$/;

export interface EncryptedCookie {
  enc: string;
  iv: string;
  tag: string;
}

function key(): Buffer {
  const raw = process.env.COOKIE_ENCRYPTION_KEY ?? '';
  if (!HEX_32_BYTES.test(raw)) {
    throw new Error('COOKIE_ENCRYPTION_KEY wajib 64 karakter hex (32 byte)');
  }
  return Buffer.from(raw, 'hex');
}

export function encryptCookie(plaintext: string): EncryptedCookie {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return {
    enc: enc.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64')
  };
}

export function decryptCookie(data: EncryptedCookie): string {
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(data.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(data.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(data.enc, 'base64')),
    decipher.final()
  ]).toString('utf8');
}
