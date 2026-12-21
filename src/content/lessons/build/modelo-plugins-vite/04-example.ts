export function miPlugin(): Plugin {
  return {
    name: 'mi-plugin',
    transform: {
      order: 'pre',
      handler(code, id) {
        return null
      },
    },
  }
}
