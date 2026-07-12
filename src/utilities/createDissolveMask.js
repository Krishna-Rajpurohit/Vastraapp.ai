// Generates the noise mask used by the fabric weave's dissolve-out / weave-in
// layers (motion-design-bible.md §3): a static per-pixel alpha texture so a
// plain opacity ramp reads as a grain-by-grain breakup instead of a flat fade.
// Computed once and cached — every weave transition reuses the same texture.

const SIZE = 64

let cached = null

function paintFromAlphas(ctx, alphas, invert) {
  const image = ctx.createImageData(SIZE, SIZE)
  for (let i = 0, p = 0; i < image.data.length; i += 4, p++) {
    const value = invert ? 255 - alphas[p] : alphas[p]
    image.data[i] = 255
    image.data[i + 1] = 255
    image.data[i + 2] = 255
    image.data[i + 3] = value
  }
  ctx.putImageData(image, 0, 0)
}

export function createDissolveMasks() {
  if (cached) return cached
  if (typeof document === 'undefined') return { mask: '', maskInverted: '' }

  const pixelCount = SIZE * SIZE
  const alphas = new Uint8ClampedArray(pixelCount)
  for (let p = 0; p < pixelCount; p++) {
    alphas[p] = Math.floor(Math.random() * 256)
  }

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')

  paintFromAlphas(ctx, alphas, false)
  const mask = canvas.toDataURL('image/png')

  paintFromAlphas(ctx, alphas, true)
  const maskInverted = canvas.toDataURL('image/png')

  cached = { mask, maskInverted }
  return cached
}
