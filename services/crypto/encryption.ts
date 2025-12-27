import { deriveKeyFromFingerprint } from './deviceFingerprint';

export interface EncryptedData {
  iv: Uint8Array;
  ciphertext: Uint8Array;
}

/**
 * 加密字符串数据
 */
export async function encryptString(plaintext: string): Promise<EncryptedData> {
  const key = await deriveKeyFromFingerprint();
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);

  // 生成随机 IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  return {
    iv,
    ciphertext: new Uint8Array(ciphertext),
  };
}

/**
 * 解密数据
 */
export async function decryptString(encrypted: EncryptedData): Promise<string> {
  const key = await deriveKeyFromFingerprint();

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: encrypted.iv },
    key,
    encrypted.ciphertext
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * 检查 Web Crypto API 是否可用
 */
export function isCryptoAvailable(): boolean {
  return typeof crypto !== 'undefined' &&
         typeof crypto.subtle !== 'undefined' &&
         typeof crypto.subtle.encrypt === 'function';
}
