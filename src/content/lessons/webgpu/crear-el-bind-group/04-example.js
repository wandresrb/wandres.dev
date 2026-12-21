const ALINEACION = device.limits.minUniformBufferOffsetAlignment; // 256 garantizado
const TAM = 96;
const paso = Math.ceil(TAM / ALINEACION) * ALINEACION;           // 256

const grande = device.createBuffer({
  label: 'uniformes por objeto',
  size: paso * objetos.length,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

const gruposPorObjeto = objetos.map((_, i) => device.createBindGroup({
  layout: layoutObjeto,
  entries: [{ binding: 0, resource: { buffer: grande, offset: i * paso, size: TAM } }],
}));
