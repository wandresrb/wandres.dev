const escena = new ArrayBuffer(288);
const f = new Float32Array(escena);
const u = new Uint32Array(escena);

f.set(ambiente, 0);          // byte 0
u[4] = luces.length;         // byte 16
// byte 20..32: padding, no lo toques

for (let i = 0; i < luces.length; i++) {
  const base = 8 + i * 8;    // byte 32 + i*32, en floats
  f.set(luces[i].posicion, base);
  f[base + 3] = luces[i].intensidad;
  f.set(luces[i].color, base + 4);
  f[base + 7] = luces[i].radio;
}
device.queue.writeBuffer(bufferEscena, 0, escena);
