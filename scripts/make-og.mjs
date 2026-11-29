import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const font = await readFile(new URL('../src/assets/fonts/mi-saju-cjk.woff2', import.meta.url))
const browser = await chromium.launch({ executablePath: process.env.MI_SAJU_CHROMIUM || undefined })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.setContent(`<!doctype html>
    <html lang="es"><head><meta charset="utf-8">
    <style>
      @font-face { font-family: MiSaju; src: url(data:font/woff2;base64,${font.toString('base64')}) format('woff2'); }
      * { box-sizing: border-box; }
      body { margin: 0; color: #28221c; background: radial-gradient(ellipse at 20% 5%, #fff8ea, #eadcc5); }
      main { position: relative; height: 558px; margin: 36px; border: 1px solid #b9a281; padding: 68px 72px; }
      .seal { display: grid; place-items: center; width: 68px; height: 68px; border: 1px solid #9b3d28; color: #9b3d28; font: 27px MiSaju; }
      h1 { font: 400 122px/1 Georgia, serif; margin: 42px 0 14px; letter-spacing: -7px; }
      p { font: 31px Georgia, serif; color: #665541; margin: 0; }
      .wheel { position: absolute; right: 76px; top: 99px; width: 360px; height: 360px; border-radius: 50%; border: 2px dotted #baa686; display: grid; place-items: center; font: 42px MiSaju; color: #665541; }
      .wheel span { position: absolute; display: grid; place-items: center; border: 1px solid #c5b394; background: #fcf6e9; width: 74px; height: 74px; border-radius: 50%; transform: translate(-50%, -50%); }
      .wood { left: 50%; top: 7%; color: #355641; }
      .fire { left: 91%; top: 36%; color: #9b3d28; }
      .earth { left: 76%; top: 85%; color: #78541f; }
      .metal { left: 24%; top: 85%; color: #515861; }
      .water { left: 9%; top: 36%; color: #375773; }
    </style></head>
    <body><main>
      <div class="seal" lang="zh-Hant">四柱</div>
      <h1>Mi Saju</h1>
      <p>Descubre tu elemento</p>
      <div class="wheel" lang="zh-Hant">五行
        <span class="wood">木</span><span class="fire">火</span><span class="earth">土</span><span class="metal">金</span><span class="water">水</span>
      </div>
    </main></body></html>`)
  await page.evaluate(async () => {
    await document.fonts.load('42px MiSaju', '四柱五行木火土金水')
    await document.fonts.ready
  })
  await page.screenshot({ path: fileURLToPath(new URL('../public/og.png', import.meta.url)) })
} finally {
  await browser.close()
}
