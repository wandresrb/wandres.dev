import { parse } from 'yaml'
import { readFile } from 'node:fs/promises'
import fg from 'fast-glob'
import type { Plugin, ResolvedConfig } from 'vite'

const ID_INDICE = 'virtual:yaml-index'
const ID_RESUELTO = '\0' + ID_INDICE

export function indice(): Partial<Plugin> {
  let config: ResolvedConfig
  return {
    configResolved(resuelta) {
      config = resuelta
    },
    resolveId(source) {
      if (source === ID_INDICE) return ID_RESUELTO
      return null
    },
    async load(id) {
      if (id !== ID_RESUELTO) return null
      const rutas = await fg('**/*.{yaml,yml}', { cwd: config.root, absolute: true })
      const pares = await Promise.all(
        rutas.map(async (ruta) => {
          this.addWatchFile(ruta)
          return [ruta, parse(await readFile(ruta, 'utf8'))]
        }),
      )
      return `export default ${JSON.stringify(Object.fromEntries(pares))}`
    },
  }
}
