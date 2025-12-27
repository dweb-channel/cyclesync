/**
 * 生成设备指纹用于密钥派生
 * 注意：这不是高安全性方案，但足以阻止简单的查看攻击
 *
 * 选择稳定的特征：
 * - 避免 userAgent（浏览器更新会变）
 * - 避免 screen width/height（旋转/窗口大小会变）
 * - 使用相对稳定的特征
 */
export function getDeviceFingerprint(): string {
  const components = [
    // 语言设置（相对稳定）
    navigator.language,
    // 时区（相对稳定）
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    // CPU 核心数（设备硬件特征，稳定）
    navigator.hardwareConcurrency?.toString() || 'unknown',
    // 颜色深度（显示器特征，稳定）
    screen.colorDepth.toString(),
    // 平台（如 MacIntel, Win32, 稳定）
    navigator.platform || 'unknown',
    // 固定应用标识
    'cyclesync-v1',
  ];

  return components.join('|');
}

/**
 * 从设备指纹派生 AES 密钥
 */
export async function deriveKeyFromFingerprint(): Promise<CryptoKey> {
  const fingerprint = getDeviceFingerprint();
  const encoder = new TextEncoder();
  const fingerprintData = encoder.encode(fingerprint);

  // 使用指纹作为密码材料
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    fingerprintData,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // 使用固定的盐值（因为我们没有服务端存储）
  const salt = encoder.encode('cyclesync-salt-v1');

  // 派生 AES-GCM 密钥
  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
