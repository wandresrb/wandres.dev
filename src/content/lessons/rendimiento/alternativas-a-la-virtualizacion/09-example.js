// worker-datos.js
let filas = [];

self.onmessage = ({ data }) => {
  if (data.tipo === 'cargar') {
    filas = data.filas;
    self.postMessage({ tipo: 'listo', total: filas.length });
    return;
  }

  if (data.tipo === 'filtrar') {
    const consulta = data.consulta.toLowerCase();
    const encontrados = [];
    for (let i = 0; i < filas.length; i++) {
      if (filas[i].nombre.toLowerCase().includes(consulta)) encontrados.push(i);
    }
    // Enviamos indices en un array tipado y transferimos su buffer:
    // cero copia, sea cual sea el tamano.
    const indices = Int32Array.from(encontrados);
    self.postMessage({ tipo: 'resultado', indices }, [indices.buffer]);
  }
};
