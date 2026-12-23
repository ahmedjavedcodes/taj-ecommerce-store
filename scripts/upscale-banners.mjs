// Enlarges the desktop banner photos to 2x (2688x1512) with Lanczos resampling and a light
// sharpen, so retina screens don't have to stretch the 1344px originals (which looks soft).
// Originals are kept; the results are written next to them as *-16x9@2x.jpg.
//   node scripts/upscale-banners.mjs
import sharp from "sharp";

const names = ["banner-floral", "banner-crystal", "banner-totes", "banner-curve"];
for (const n of names) {
  const src = `public/images/${n}-16x9.jpg`;
  const out = `public/images/${n}-16x9@2x.jpg`;
  const info = await sharp(src)
    .resize({ width: 2688, height: 1512, kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.9, m1: 0.6, m2: 1.8 })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
