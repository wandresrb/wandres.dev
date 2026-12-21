export const ESTADOS = {
  INICIAL: 'inicial',
  COMPROBANDO: 'comprobando',    // hay WebGL, hay rendimiento
  CARGANDO: 'cargando',          // descargando recursos
  PREPARANDO: 'preparando',      // compilando shaders, subiendo texturas
  ACTIVO: 'activo',
  PAUSADO: 'pausado',
  DEGRADADO: 'degradado',        // funciona, pero con calidad reducida
  ALTERNATIVA: 'alternativa',    // sin 3D, contenido estatico
  ERROR: 'error',
};

const TRANSICIONES = {
  inicial: ['comprobando'],
  comprobando: ['cargando', 'alternativa'],
  cargando: ['preparando', 'error', 'alternativa'],
  preparando: ['activo', 'error'],
  activo: ['pausado', 'degradado', 'error'],
  pausado: ['activo', 'error'],
  degradado: ['activo', 'pausado', 'alternativa'],
  alternativa: [],
  error: ['alternativa'],
};

export function crearMaquina(alCambiar) {
  let actual = ESTADOS.INICIAL;

  return {
    get estado() {
      return actual;
    },
    ir(siguiente) {
      if (!TRANSICIONES[actual].includes(siguiente)) {
        console.warn(`transicion invalida: ${actual} -> ${siguiente}`);
        return false;
      }
      const anterior = actual;
      actual = siguiente;
      alCambiar(actual, anterior);
      return true;
    },
  };
}
