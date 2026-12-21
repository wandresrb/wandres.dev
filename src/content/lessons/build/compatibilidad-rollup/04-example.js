// Un plugin identico en Rollup y en Rolldown
export default function miPlugin() {
  return {
    name: 'mi-plugin',
    resolveId(source) {
      if (source === 'virtual:config') return source
      return null
    },
    load(id) {
      if (id === 'virtual:config') return 'export const modo = "prod"'
      return null
    },
  }
}
