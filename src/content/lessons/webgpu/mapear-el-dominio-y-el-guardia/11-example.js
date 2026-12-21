const argsDispatch = device.createBuffer({
  size: 12,                                   // 3 x u32
  usage: GPUBufferUsage.INDIRECT
       | GPUBufferUsage.STORAGE
       | GPUBufferUsage.COPY_DST,
});
// Y = Z = 1 se escriben una vez y no cambian.
device.queue.writeBuffer(argsDispatch, 4, new Uint32Array([1, 1]));
