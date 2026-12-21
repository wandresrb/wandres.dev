// INVALIDO: MAP_READ solo admite COPY_DST.
device.createBuffer({ size: 256, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.STORAGE });

// INVALIDO: MAP_READ y MAP_WRITE juntos.
device.createBuffer({ size: 256, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.MAP_WRITE });

// INVALIDO: MAP_WRITE no admite COPY_DST.
device.createBuffer({ size: 256, usage: GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_DST });

// VALIDO: el buffer de staging para leer resultados.
device.createBuffer({ size: 256, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
