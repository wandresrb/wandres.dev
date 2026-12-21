const uniformes = new Float32Array(32);            // dos mat4x4f
const bufferUniformes = device.createBuffer({
  size: uniformes.byteLength,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

function subirCamara(modelo: Mat4, ojo: Vec3, objetivo: Vec3, arriba: Vec3) {
  const mv = modeloVistaRelativo(modelo, ojo, objetivo, arriba);
  const proj = perspectiva(Math.PI / 3, canvas.width / canvas.height, 0.1, 1e5);
  uniformes.set(mv, 0);        // f64 -> f32, con valores ya pequenos
  uniformes.set(proj, 16);
  device.queue.writeBuffer(bufferUniformes, 0, uniformes);
}
