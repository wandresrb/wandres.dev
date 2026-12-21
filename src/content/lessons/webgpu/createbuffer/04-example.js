const alinear = (n, a) => Math.ceil(n / a) * a;

const uniformes = device.createBuffer({
  label: 'uniformes de camara',
  size: alinear(datos.byteLength, 16),
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});
