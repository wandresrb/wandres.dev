const pass = encoder.beginComputePass();
pass.setPipeline(pipelineGenerar);
pass.setBindGroup(0, grupoGenerar);
pass.dispatchWorkgroups(Math.ceil(ANCHO / 8), Math.ceil(ALTO / 8));
pass.end();

// En el mismo encoder: el render pass ve las escrituras del compute.
const rp = encoder.beginRenderPass(descriptorPass);
rp.setPipeline(pipelineDibujo);
rp.setBindGroup(0, grupoMuestreo);   // aquí 'destino' va como texture, no storage
rp.draw(3);
rp.end();
