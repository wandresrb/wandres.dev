// forma simplificada del plugin que integra el compilador
export function astroPlugin() {
  return {
    name: 'astro',
    async transform(code, id) {
      if (!id.endsWith('.astro')) return null;
      const resultado = await compilar(code, id); // compilador en Rust
      return { code: resultado.js, map: resultado.map };
    },
  };
}
