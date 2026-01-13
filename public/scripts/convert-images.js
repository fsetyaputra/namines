const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const srcDir = path.join(__dirname, '..', 'images');
const sizes = [320, 640, 1024];

function isImage(file) {
  return /\.(jpe?g|png)$/i.test(file);
}

async function processFile(filePath) {
  const ext = path.extname(filePath);
  const base = filePath.slice(0, -ext.length);

  try {
    const img = sharp(filePath);
    const metadata = await img.metadata();

    // create resized JPGs and WEBPs
    await Promise.all(
      sizes.map(async w => {
        if (metadata.width && metadata.width < w) {
          // skip upscaling; still create at original width for that size
          return;
        }
        const jpgOut = `${base}-${w}.jpg`;
        const webpOut = `${base}-${w}.webp`;

        await img.resize(w).jpeg({ quality: 80 }).toFile(jpgOut).catch(() => {});
        await img.resize(w).webp({ quality: 75 }).toFile(webpOut).catch(() => {});
      })
    );

    // also write a webp at original size
    const webpFull = `${base}.webp`;
    await img.webp({ quality: 75 }).toFile(webpFull).catch(() => {});

    console.log(`Processed ${filePath}`);
  } catch (err) {
    console.warn('Failed to process', filePath, err.message);
  }
}

async function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && isImage(entry.name)) await processFile(full);
  }
}

walk(srcDir).then(() => console.log('Image conversion complete')).catch(err => console.error(err));