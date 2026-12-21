const pass = encoder.beginRenderPass(descriptorRender);

pass.setPipeline(pipelineOpaco);
pass.setBindGroup(0, grupoEscena);
pass.setVertexBuffer(0, vertices);

pass.executeBundles([bundleEstatico]);   // aqui se limpia todo

// ERROR: no hay pipeline fijado. La validacion lo rechaza.
// pass.draw(3);

// Correcto: volver a fijar lo que haga falta.
pass.setPipeline(pipelineOpaco);
pass.setBindGroup(0, grupoEscena);
pass.setVertexBuffer(0, vertices);
pass.draw(3);

pass.end();
