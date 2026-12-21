const CONSULTAS = 2;
const BYTES = CONSULTAS * 8;
const activo = device.features.has("timestamp-query");

const querySet = activo
  ? device.createQuerySet({ type: "timestamp", count: CONSULTAS })
  : null;

const bufferResolucion = activo
  ? device.createBuffer({
      size: BYTES,
      usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
    })
  : null;

const bufferLectura = activo
  ? device.createBuffer({
      size: BYTES,
      usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
    })
  : null;

async function medirUnPass(): Promise<number | null> {
  const encoder = device.createCommandEncoder({ label: "fotograma medido" });

  const pass = encoder.beginRenderPass({
    colorAttachments: [{
      view: contexto.getCurrentTexture().createView(),
      clearValue: { r: 0.02, g: 0.02, b: 0.05, a: 1 },
      loadOp: "clear",
      storeOp: "store",
    }],
    ...(activo && querySet
      ? {
          timestampWrites: {
            querySet,
            beginningOfPassWriteIndex: 0,
            endOfPassWriteIndex: 1,
          },
        }
      : {}),
  });

  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.draw(3);
  pass.end();

  // Fuera del pass, y solo si el buffer de lectura esta libre.
  if (activo && querySet && bufferResolucion && bufferLectura) {
    encoder.resolveQuerySet(querySet, 0, CONSULTAS, bufferResolucion, 0);
    if (bufferLectura.mapState === "unmapped") {
      encoder.copyBufferToBuffer(bufferResolucion, 0, bufferLectura, 0, BYTES);
    }
  }

  device.queue.submit([encoder.finish()]);

  if (!activo || !bufferLectura) return null;
  if (bufferLectura.mapState !== "unmapped") return null;

  await bufferLectura.mapAsync(GPUMapMode.READ);
  const crudos = new BigInt64Array(bufferLectura.getMappedRange());
  const inicio = crudos[0];
  const fin = crudos[1];
  bufferLectura.unmap();

  if (fin <= inicio) return null;           // ranura sin escribir o cuantizada a 0
  return Number(fin - inicio) / 1e6;
}
