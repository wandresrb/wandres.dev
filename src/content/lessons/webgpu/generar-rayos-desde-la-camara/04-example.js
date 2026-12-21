const datos = new ArrayBuffer(64);
const f = new Float32Array(datos);
const u = new Uint32Array(datos);

f.set(origen, 0);    f[3]  = Math.tan(fovY * 0.5);
f.set(derecha, 4);   f[7]  = ancho / alto;
f.set(arriba, 8);    u[11] = frame;
f.set(adelante, 12); u[15] = muestras;

device.queue.writeBuffer(bufCamara, 0, datos);
