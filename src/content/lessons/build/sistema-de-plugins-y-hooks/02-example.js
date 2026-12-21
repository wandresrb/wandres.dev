export function miPlugin(opciones = {}) {
  return {
    name: 'mi-plugin',
    buildStart() {
      this.info('empieza la fase de build');
    },
    generateBundle(output, bundle) {
      this.info('empieza la fase de output');
    },
  };
}
