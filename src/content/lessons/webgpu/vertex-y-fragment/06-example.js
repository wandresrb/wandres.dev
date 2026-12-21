fragment: {
  module: modulo,
  entryPoint: 'fs',
  targets: [
    { format: 'rgba16float' },                          // @location(0)
    { format: 'rgba8unorm', writeMask: GPUColorWrite.ALL },  // @location(1)
    { format: 'rg16float',
      writeMask: GPUColorWrite.RED | GPUColorWrite.GREEN },  // @location(2)
  ],
}
