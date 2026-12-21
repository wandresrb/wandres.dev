let [leer, escribir] = [bufferA, bufferB];

function paso(encoder) {
  const pase = encoder.beginComputePass();
  pase.setPipeline(pipelineSimulacion);
  pase.setBindGroup(0, grupos.get(leer));   // grupos precreados por combinacion
  pase.dispatchWorkgroups(Math.ceil(N / 64));
  pase.end();
  [leer, escribir] = [escribir, leer];      // intercambio para el siguiente paso
}
