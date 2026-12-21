const gl = renderer.getContext();
const rango = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
console.log('tamano de punto soportado:', rango[0], 'a', rango[1]);
