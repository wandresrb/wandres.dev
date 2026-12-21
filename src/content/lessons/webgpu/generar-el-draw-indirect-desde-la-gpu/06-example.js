pase.setPipeline(pipeline);
pase.setBindGroup(0, grupoEscena);
pase.setVertexBuffer(0, vertices);
pase.setIndexBuffer(indices, 'uint32');
pase.drawIndexedIndirect(args, 0);
