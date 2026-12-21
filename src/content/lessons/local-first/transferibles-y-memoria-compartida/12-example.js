// en el servidor: las dos cabeceras que abren la puerta
respuesta.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
respuesta.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');

// en el cliente: la unica comprobacion que vale
self.crossOriginIsolated;   // true solo si ambas llegaron y todo coopero
