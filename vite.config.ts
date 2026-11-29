import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function siteMetadata(value: string | undefined): Plugin {
  return {
    name: 'mi-saju-site-metadata',
    transformIndexHtml() {
      const site = value?.trim() ? new URL(value.trim()) : undefined
      if (site) {
        if (!['https:', 'http:'].includes(site.protocol) || site.search || site.hash || site.username || site.password) {
          throw new Error('VITE_SITE_URL debe ser la URL pública del sitio, sin parámetros ni fragmento.')
        }
        if (!site.pathname.endsWith('/')) site.pathname += '/'
      }
      return [
        { tag: 'meta', attrs: { property: 'og:image', content: site ? new URL('og.png', site).href : './og.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Mi Saju · Descubre tu elemento' } },
        ...(site ? [
          { tag: 'meta', attrs: { property: 'og:url', content: site.href } },
          { tag: 'link', attrs: { rel: 'canonical', href: site.href } },
        ] : []),
      ]
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: process.env.VITE_BASE ?? './',
    plugins: [tailwindcss(), siteMetadata(env.VITE_SITE_URL)],
  }
})
