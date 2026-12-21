const datos = ctx.getImageData(0, 0, w, h);
const p32 = new Uint32Array(datos.data.buffer);

// Rellenar todos los pixeles de un color de un solo golpe
p32.fill(0xFF1E1E2E);    // ojo con el orden de bytes, ver abajo
