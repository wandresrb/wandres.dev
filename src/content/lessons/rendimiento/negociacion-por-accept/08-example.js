// Normalizacion previa: de decenas de cadenas a tres valores.
const acepta = peticion.headers.get('Accept') || '';
const clave = acepta.includes('image/avif') ? 'avif'
  : acepta.includes('image/webp') ? 'webp'
  : 'base';

// La peticion que llega al origen lleva un Accept canonico.
const alOrigen = new Request(peticion, {
  headers: new Headers({ ...Object.fromEntries(peticion.headers), Accept: clave }),
});
