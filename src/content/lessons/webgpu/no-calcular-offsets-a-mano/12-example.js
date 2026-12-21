const c = vista(Camara);
c.vista.set([1001, ...new Array(15).fill(0)]);
c.proyeccion.set([1002, ...new Array(15).fill(0)]);
c.viewProj.set([1003, ...new Array(15).fill(0)]);
c.posicion.set([1004, 0, 0]);
c.tiempo.set(1005);

// ... crear pipeline, despachar, leer 'salida' con mapAsync ...
const leido = new Float32Array(bufferLectura.getMappedRange());
console.assert(leido[0] === 1001, 'vista desplazada');
console.assert(leido[3] === 1004, 'posicion desplazada');
console.assert(leido[4] === 1005, 'tiempo desplazado');
