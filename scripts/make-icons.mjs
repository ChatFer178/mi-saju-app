import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const publicDir = new URL('../public/', import.meta.url)
const seal = await readFile(new URL('favicon.svg', publicDir))
const browser = await chromium.launch({ executablePath: process.env.MI_SAJU_CHROMIUM || undefined })
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  for (const [size, name] of [[192, 'icon-192'], [512, 'icon-512'], [180, 'apple-touch-icon']]) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(`<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
      body { margin: 0; height: 100vh; display: grid; place-items: center; background: #f8efe1; }
      img { width: 80%; height: 80%; }
      </style></head><body><img src="data:image/svg+xml;base64,${seal.toString('base64')}" alt="Mi Saju"></body></html>`)
    await page.locator('img').evaluate(image => image.decode())
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, publicDir)) })
  }
} finally {
  await browser.close()
}
