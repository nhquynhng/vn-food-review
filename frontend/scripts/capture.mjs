import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

await mkdir('screenshots', { recursive: true })
const reference = await createServer({
  configFile: false,
  root: resolve('Khám phá Ẩm thực Việt'),
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1', port: 5177, strictPort: true },
})
await reference.listen()
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  const routes = [
    ['discover', '/'], ['detail', '/#/place/1'],
    ['dashboard', '/#/dashboard'], ['ml', '/#/ml'],
  ]
  for (const [name, route] of routes) {
    await page.goto(`http://127.0.0.1:5176${route}`, { waitUntil: 'networkidle' })
    await page.screenshot({ path: `screenshots/${name}-desktop.png`, fullPage: true })
    console.log(JSON.stringify({ page: name, brokenImages: await page.locator('img').evaluateAll(images => images.filter(image => !image.naturalWidth).map(image => image.src)) }))
  }
  await page.goto('http://127.0.0.1:5177', { waitUntil: 'networkidle' })
  await page.screenshot({ path: 'screenshots/figma-reference-desktop.png', fullPage: true })
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 })
    for (const [name, route] of routes) {
      await page.goto(`http://127.0.0.1:5176${route}`, { waitUntil: 'networkidle' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      if (overflow) throw new Error(`${name} overflows at ${width}px`)
      if (width === 390) await page.screenshot({ path: `screenshots/${name}-mobile.png`, fullPage: true })
    }
  }
} finally {
  await browser.close()
  await reference.close()
}
