const N = 512;                                   // elementos por bloque
const bloques = Math.ceil(n / N);

const ST = GPUBufferUsage.STORAGE;
const CD = GPUBufferUsage.COPY_DST;
const CS = GPUBufferUsage.COPY_SRC;

const bufDatos  = device.createBuffer({ size: n * 4,       usage: ST | CD | CS });
const bufSalida = device.createBuffer({ size: n * 4,       usage: ST | CS });
const bufSumas  = device.createBuffer({ size: bloques * 4, usage: ST });
const bufDesf   = device.createBuffer({ size: bloques * 4, usage: ST });

const enc = device.createCommandEncoder();
const pass = enc.beginComputePass();

// 1. scan por bloque -> bufSalida, y totales -> bufSumas
pass.setPipeline(pipeScanBloque);
pass.setBindGroup(0, bgPasada1);
pass.dispatchWorkgroups(bloques);

// 2. scan de bufSumas -> bufDesf   (un solo workgroup si bloques <= N)
pass.setPipeline(pipeScanBloque);
pass.setBindGroup(0, bgPasada2);
pass.dispatchWorkgroups(Math.ceil(bloques / N));

// 3. bufSalida[i] += bufDesf[i / N]
pass.setPipeline(pipeSumarDesfase);
pass.setBindGroup(0, bgPasada3);
pass.dispatchWorkgroups(Math.ceil(n / 256));

pass.end();
device.queue.submit([enc.finish()]);
