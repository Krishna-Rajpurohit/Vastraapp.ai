# AI Image Search — source product images

Drop your original PNG product images in this folder, then run:

```
npm run convert-ai-search-images
```

Every PNG here is converted to optimized WebP (same filename, transparency
preserved) inside `assets/ai-search-images-webp/`. The website loads only the
WebP versions — these PNGs are never referenced by the site.

Source photos are plain numbered files (`1.png` … `19.png`) — one per catalog
garment. The link between a filename and a product is the `image` field on
that product's entry in `src/components/imagesearch/imageSearchData.js`
(`PRODUCTS['krishna-classic-kurti'].image === '2'` → renders `2.webp`).
Products without an `image` fall back to their built-in garment illustration.
