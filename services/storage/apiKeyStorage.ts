import { STORAGE_KEYS } from '../../constants/cycle.constants';
import { getDB, isIndexedDBAvailable } from './db';
import { encryptString, decryptString, isCryptoAvailable } from '../crypto/encryption';

const API_KEY_STORE_KEY = 'api_key';

// IndexedDB 存储格式（数组可以正确序列化）
interface StoredEncryptedData {
  iv: number[];
  ciphertext: number[];
}

/**
 * 保存加密的 API Key
 */
export async function saveApiKey(apiKey: string): Promise<void> {
  // 如果加密可用，使用加密存储
  if (isCryptoAvailable() && isIndexedDBAvailable()) {
    try {
      const encrypted = await encryptString(apiKey);
      // 转换为普通数组以确保 IndexedDB 正确序列化
      const storable: StoredEncryptedData = {
        iv: Array.from(encrypted.iv),
        ciphertext: Array.from(encrypted.ciphertext),
      };
      const db = await getDB();
      await db.put('secrets', storable as unknown as { iv: Uint8Array; ciphertext: Uint8Array }, API_KEY_STORE_KEY);
      // 成功保存后，清理 localStorage 中的明文
      localStorage.removeItem(STORAGE_KEYS.API_KEY);
      return;
    } catch (e) {
      console.warn('Encrypted storage failed, falling back to localStorage:', e);
    }
  }

  // Fallback: 明文存储到 localStorage
  localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
}

/**
 * 读取并解密 API Key
 */
export async function getApiKey(): Promise<string | null> {
  // 首先尝试从加密存储读取
  if (isCryptoAvailable() && isIndexedDBAvailable()) {
    try {
      const db = await getDB();
      const stored = await db.get('secrets', API_KEY_STORE_KEY) as StoredEncryptedData | undefined;
      if (stored && stored.iv && stored.ciphertext) {
        // 从普通数组转换回 Uint8Array
        const encrypted = {
          iv: new Uint8Array(stored.iv),
          ciphertext: new Uint8Array(stored.ciphertext),
        };
        return await decryptString(encrypted);
      }
    } catch (e) {
      console.warn('Failed to decrypt API key, may need re-entry:', e);
      // 解密失败（可能是设备指纹变化），返回 null 让用户重新输入
    }
  }

  // Fallback: 从 localStorage 读取
  return localStorage.getItem(STORAGE_KEYS.API_KEY);
}

/**
 * 删除 API Key
 */
export async function removeApiKey(): Promise<void> {
  // 清理两个存储位置
  localStorage.removeItem(STORAGE_KEYS.API_KEY);

  if (isIndexedDBAvailable()) {
    try {
      const db = await getDB();
      await db.delete('secrets', API_KEY_STORE_KEY);
    } catch (e) {
      console.warn('Failed to remove API key from IndexedDB:', e);
    }
  }
}

/**
 * 检查 API Key 是否已配置且格式有效
 */
export async function hasApiKey(): Promise<boolean> {
  const key = await getApiKey();
  // 验证 key 存在且包含 '.'（Zhipu API Key 格式要求）
  return key !== null && key.length > 0 && key.includes('.');
}
