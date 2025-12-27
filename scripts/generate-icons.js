import sharp from 'sharp';
import { readFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, '../public/icons');

// 确保目录存在
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

// 读取 SVG 源文件
const svg512 = readFileSync(join(iconsDir, 'icon-512.svg'));

// 需要生成的图标尺寸
const sizes = [
  { size: 192, name: 'icon-192.png' },
  { size: 512, name: 'icon-512.png' },
  { size: 180, name: 'apple-touch-icon.png' },  // iOS
  { size: 144, name: 'icon-144.png' },
  { size: 96, name: 'icon-96.png' },
  { size: 72, name: 'icon-72.png' },
  { size: 48, name: 'icon-48.png' },
];

// 生成 maskable 图标（带安全区域）
async function generateMaskableIcon(svgBuffer, size, outputPath) {
  // maskable 图标需要在安全区域内（中心 80%）
  const safeSize = Math.floor(size * 0.8);
  const padding = Math.floor((size - safeSize) / 2);

  const resizedIcon = await sharp(svgBuffer)
    .resize(safeSize, safeSize)
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 244, g: 63, b: 94, alpha: 1 } // #f43f5e
    }
  })
    .composite([{ input: resizedIcon, left: padding, top: padding }])
    .png()
    .toFile(outputPath);
}

async function generateIcons() {
  console.log('🎨 Generating PWA icons...\n');

  for (const { size, name } of sizes) {
    const outputPath = join(iconsDir, name);
    await sharp(svg512)
      .resize(size, size)
      .png()
      .toFile(outputPath);
    console.log(`✅ Generated ${name} (${size}x${size})`);
  }

  // 生成 maskable 图标
  await generateMaskableIcon(svg512, 512, join(iconsDir, 'icon-512-maskable.png'));
  console.log('✅ Generated icon-512-maskable.png (512x512)');

  console.log('\n🎉 All icons generated successfully!');
}

generateIcons().catch(console.error);
