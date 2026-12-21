const N = 1024;
const TAM = N * 4;                       // 1024 floats

// El que escribe el shader: memoria rapida del dispositivo.
const trabajo = device.createBuffer({
  label: 'resultado del computo',
  size: TAM,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
});

// El que lee la CPU: memoria visible, solo estos dos flags.
const staging = device.createBuffer({
  label: 'staging de lectura',
  size: TAM,
  usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
});
