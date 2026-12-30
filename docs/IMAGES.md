# Replacing the pictures

Every picture is declared once, in `src/config/images.ts`. The files are in `public/images`.
The packs (`hero-boutique-pack-neuf.jpg`, `pack-*.jpg`) and the four `component-*.jpg` photos are your real products.
The shops (`business-*.jpg`) and the video cover are temporary.

## Replace a photo

1. Export your photo at the size below, in JPG.
2. Save it in `public/images` **under the same file name**, replacing the old one.
3. In `src/config/images.ts`, change `placeholder: true` to `placeholder: false` for that picture,
   and adjust its `alt` text (Arabic and French) if the scene is different.
4. Run `npm run preflight`: it warns you if the proportions are wrong.

The site makes the lighter versions (AVIF, WebP, phone sizes) by itself.

| File | Size | Proportions | What to show |
| --- | --- | --- | --- |
| `hero-boutique-pack-neuf.jpg` | 2000 x 1950 | about 1:1 | Top of the page: your real new pack, cut out of your photo and set on a shop counter. The shop is only a setting. The machine is 280 pixels wide in the picture supplied, so it was enlarged: send the original photo to get a sharper one. |
| `pack-neuf.jpg` | 1400 x 1050 | 4:3 | The real new pack on a white background. The current file is small (cut from a 428 x 428 picture): replace it with the original when you can. |
| `pack-occasion.jpg` | 1400 x 1050 | 4:3 | The real used pack, same framing. Your photo, with the wall behind it replaced by white. |
| `component-ecran.jpg` | 1104 x 828 | 4:3 | The touchscreen, on a white background |
| `component-imprimante-printly.jpg` | 1112 x 834 | 4:3 | The PRINTLY printer, on a white background |
| `component-tiroir-caisse.jpg` | 976 x 732 | 4:3 | The cash drawer, on a white background |
| `component-logiciel-posmarko.jpg` | 1012 x 759 | 4:3 | The POSMARKO software box, on a white background |
| `business-*.jpg` (9 files) | 1000 x 750 | 4:3 | Shops, ideally your own customers with their agreement |
| `demo-video-poster.jpg` | 1800 x 1013 | 16:9 | Cover of the video |

**White background:** `onWhite: true` is for a product alone on a white background: it is shown whole, never cropped.

**Hero photo:** `heroStage` is the part of the photo that is always visible, with the pack in it. The rest fills wider or taller screens.
The names, icons and arrows are drawn by the page, not in the file. They are placed for this exact photo: after replacing it,
update `heroStage`, then move the points in `heroCallouts` (`src/config/images.ts`) or set `showCallouts` to `false`.
`pack` writes the name of the pack on the photo. Change it if the photo shows the other pack.

## Add the demonstration video

In `src/config/images.ts`, set `demoVideo.source`:

```ts
source: { type: "file", src: "/video/demo.mp4" }   // file placed in public/video
source: { type: "youtube", id: "XXXXXXXXXXX" }     // the code at the end of the YouTube link
```

## Source of the temporary photos

All from Unsplash, under the [Unsplash licence](https://unsplash.com/license).

| File | Photographer | Source |
| --- | --- | --- |
| `business-cafe.jpg` | Ceba Solutions | https://unsplash.com/photos/7mC6Y9hmR3g |
| `business-clothing.jpg` | Bayu Syaits | https://unsplash.com/photos/y5vzB7nisbk |
| `business-cosmetics.jpg` | Ela De Pure | https://unsplash.com/photos/7NPphZS4rfw |
| `business-electronics.jpg` | Declan Sun | https://unsplash.com/photos/OILpZDEVHGU |
| `business-grocery.jpg` | Emma . | https://unsplash.com/photos/iuplZnB6VSg |
| `business-minimarket.jpg` | Jack Lee | https://unsplash.com/photos/IH65r4HEQWQ |
| `business-other-retail.jpg` | Tomasz Anusiewicz | https://unsplash.com/photos/KCTxzibaLvI |
| `business-restaurant.jpg` | Le Salama Marrakech | https://unsplash.com/photos/uPSRGpkqxIw |
| `business-snack.jpg` | Bruno BD | https://unsplash.com/photos/lhaSwygdXt8 |
| `hero-boutique-pack-neuf.jpg` (shop behind the pack) | Ela De Pure | https://unsplash.com/photos/nzisN6dYiV8 |
| `hero-boutique-pack-neuf.jpg` (wood of the counter) | Maria Kovalets | https://unsplash.com/photos/SMHlc6u80-A |
| `demo-video-poster.jpg` | Vagaro | https://unsplash.com/photos/WutyX2VHREg |
