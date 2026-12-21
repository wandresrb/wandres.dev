// El empaquetador no puede saber que fichero es. No genera fragmento.
const ruta = obtenerRutaDelServidor();
const mod = await import(ruta);
