import { parse } from 'yaml'
import type { Plugin } from 'vite'

const RE_YAML = /\.ya?ml$/

export default function yaml(): Plugin {
  return {
    name: 'vite-plugin-yaml',
    enforce: 'pre',
    transform(code, id) {
      if (!RE_YAML.test(id)) return null
      const datos = parse(code)
      return {
        code: `export default ${JSON.stringify(datos)}`,
        map: { mappings: '' },
      }
    },
  }
}
