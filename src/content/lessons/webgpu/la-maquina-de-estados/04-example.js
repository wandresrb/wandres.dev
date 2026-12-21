const pase = encoder.beginRenderPass(descriptorDelPase);
pase.setPipeline(pipeline);         // todo el estado grafico, de una vez
pase.setBindGroup(0, recursos);     // todos los recursos, de una vez
pase.setVertexBuffer(0, vertices);
pase.draw(3);
pase.end();
