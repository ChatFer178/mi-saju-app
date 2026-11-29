import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'

function siteMetadata(value: string | undefined, base: string): Plugin {
  const site = value?.trim() ? new URL(value.trim()) : undefined
  if (site) {
    if (!['https:', 'http:'].includes(site.protocol) || site.search || site.hash || site.username || site.password) {
      throw new Error('VITE_SITE_URL debe ser la URL pública del sitio, sin parámetros ni fragmento.')
    }
    if (!site.pathname.endsWith('/')) site.pathname += '/'
  }

  let publicDir: string
  return {
    name: 'mi-saju-site-metadata',
    configResolved(config) {
      publicDir = config.publicDir
    },
    transformIndexHtml() {
      const tags: HtmlTagDescriptor[] = [
        { tag: 'meta', injectTo: 'head', attrs: { property: 'og:image', content: site ? new URL('og.png', site).href : './og.png' } },
        { tag: 'meta', injectTo: 'head', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', injectTo: 'head', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', injectTo: 'head', attrs: { property: 'og:image:alt', content: 'Mi Saju · Descubre tu elemento' } },
      ]
      if (site) {
        tags.push(
          { tag: 'meta', injectTo: 'head', attrs: { property: 'og:url', content: site.href } },
          { tag: 'link', injectTo: 'head', attrs: { rel: 'canonical', href: site.href } },
        )
      }
      return tags
    },
    async generateBundle() {
      const absoluteBase = /^\/(?!\/)/.test(base) ? base : undefined
      const home = site?.href ?? absoluteBase ?? './'
      const href = home.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
      if (!publicDir) this.error('Se necesita publicDir para generar la página 404.')
      const template = await readFile(resolve(publicDir, '404.html'), 'utf8')
      const homeMarker = 'href="./"'
      if (!template.includes(homeMarker)) this.error(`La plantilla 404.html no contiene el enlace de inicio ${homeMarker}.`)
      this.emitFile({ type: 'asset', fileName: '404.html', source: template.replace(homeMarker, () => `href="${href}"`) })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const base = env.VITE_BASE ?? process.env.VITE_BASE ?? './'
  return {
    base,
    plugins: [tailwindcss(), siteMetadata(env.VITE_SITE_URL, base)],
  }
})
