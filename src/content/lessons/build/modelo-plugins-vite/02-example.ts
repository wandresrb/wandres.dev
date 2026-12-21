// mi-plugin.ts
import type { Plugin } from 'vite'

export function miPlugin(opciones = {}): Plugin {
  return {
    name: 'mi-plugin',
    enforce: 'pre',
    buildStart() {
      this.warn('el build acaba de empezar')
    },
    transform(code, id) {
      if (!id.endsWith('.especial')) return null
      return { code: reescribir(code), map: null }
    },
  }
}
