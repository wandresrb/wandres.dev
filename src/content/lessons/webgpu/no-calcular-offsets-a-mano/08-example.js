function vista(layout, buffer = new ArrayBuffer(layout.size), base = 0) {
  const f32 = new Float32Array(buffer);
  const u32 = new Uint32Array(buffer);
  const i32 = new Int32Array(buffer);
  const api = { buffer, base };

  for (const [nombre, c] of Object.entries(layout.campos)) {
    const idx = (base + c.offset) / 4;
    const n = c.size / 4;
    const arr = c.size === 4 && nombre.startsWith('n') ? u32 : f32;
    api[nombre] = {
      set: (v) => (typeof v === 'number' ? (arr[idx] = v) : arr.set(v, idx)),
      get idx() { return idx; },
    };
  }
  api.u32 = u32; api.i32 = i32; api.f32 = f32;
  return api;
}

const camara = vista(Camara);
camara.vista.set(matrizVista);
camara.proyeccion.set(matrizProyeccion);
camara.posicion.set([0, 2, 5]);
camara.tiempo.set(performance.now() / 1000);
device.queue.writeBuffer(bufferCamara, 0, camara.buffer);
