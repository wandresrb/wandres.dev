// Divergencia por rendimiento: un hook con filtro declarativo
export default function soloVue() {
  return {
    name: 'solo-vue',
    transform: {
      filter: { id: /\.vue$/ },
      handler(code, id) {
        // El nucleo en Rust ya descarto lo que no es .vue
        return transformarVue(code)
      },
    },
  }
}
