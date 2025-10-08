// src/lib/crypto.ts
import CryptoJS from 'crypto-js';

/**
 * Encrypts a plaintext string using AES encryption.
 * @param text The plaintext to encrypt.
 * @param masterKey The secret key (user's master password).
 * @returns The Base64-encoded ciphertext.
 */
export function encrypt(text: string, masterKey: string): string {
  if (!text) return '';
  return CryptoJS.AES.encrypt(text, masterKey).toString();
}

/**
 * Decrypts a ciphertext string using AES encryption.
 * @param ciphertext The Base64-encoded ciphertext to decrypt.
 * @param masterKey The secret key (user's master password).
 * @returns The original plaintext.
 */
export function decrypt(ciphertext: string, masterKey: string): string {
  if (!ciphertext) return '';
  const bytes = CryptoJS.AES.decrypt(ciphertext, masterKey);
  return bytes.toString(CryptoJS.enc.Utf8);
}