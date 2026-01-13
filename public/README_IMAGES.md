Image optimization

This project includes a small Node script to generate responsive images (JPEG + WebP) at multiple widths and place them next to the originals.

How it works

- Script: `scripts/convert-images.js` (uses `sharp`)
- Sizes generated: `320`, `640`, `1024` (files are named `image-320.webp`, `image-640.jpg`, etc.)
- The script also writes a `image.webp` copy at original size

Usage

1. Install dependencies:
   npm install

2. Generate images:
   npm run images

3. Open a local server to verify the site (
   `python3 -m http.server 8000` or use Live Server in VS Code)

Notes

- The script will skip files that aren't .jpg/.jpeg/.png.
- Generated files are placed next to the original images.
- You can adjust `sizes` or `quality` in `scripts/convert-images.js`.
- Consider adding generated images to your build pipeline or CI; committing large generated files is optional and up to you.