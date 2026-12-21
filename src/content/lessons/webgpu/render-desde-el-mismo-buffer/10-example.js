// [vertexCount, instanceCount, firstVertex, firstInstance]
const bufIndirecto = device.createBuffer({
  size: 16,
  usage: GPUBufferUsage.INDIRECT | GPUBufferUsage.STORAGE
       | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(bufIndirecto, 0, new Uint32Array([6, 0, 0, 0]));
