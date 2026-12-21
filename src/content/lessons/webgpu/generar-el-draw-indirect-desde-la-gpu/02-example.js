const args = device.createBuffer({
  label: 'args indirectos',
  size: 5 * 4,                                    // drawIndexedIndirect
  usage: GPUBufferUsage.INDIRECT
       | GPUBufferUsage.STORAGE
       | GPUBufferUsage.COPY_DST,
});
