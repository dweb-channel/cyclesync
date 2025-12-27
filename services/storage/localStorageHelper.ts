/**
 * 通用 localStorage 读取函数
 * 统一处理 SSR 环境检查、JSON 解析和错误处理
 * @param key - localStorage 键名
 * @param fallback - 解析失败时的默认值
 * @returns 解析后的值或默认值
 */
export function getFromLocalStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * 通用 localStorage 写入函数
 * @param key - localStorage 键名
 * @param value - 要存储的值
 */
export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to save to localStorage (${key}):`, e);
  }
}

/**
 * 从 localStorage 移除项
 * @param key - localStorage 键名
 */
export function removeFromLocalStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`Failed to remove from localStorage (${key}):`, e);
  }
}
