// Un pass de computo NO puede estar dentro de un render pass.
// Son passes hermanos dentro del mismo encoder.
const enc = device.createCommandEncoder();

const compute = enc.beginComputePass();
compute.setPipeline(simulacion);
compute.setBindGroup(0, bgSimulacion);
compute.dispatchWorkgroups(numGrupos);
compute.end();                            // obligatorio antes de abrir otro pass

const render = enc.beginRenderPass(descriptorDeRender);
render.setPipeline(dibujo);
render.setBindGroup(0, bgDibujo);         // puede leer lo que el compute escribio
render.draw(6, numParticulas);
render.end();

device.queue.submit([enc.finish()]);
