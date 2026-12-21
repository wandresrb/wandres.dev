const encoder = device.createCommandEncoder();

const cull = encoder.beginComputePass({ label: 'culling' });
cull.setPipeline(pFrustum);   cull.setBindGroup(0, gFrustum);
cull.dispatchWorkgroups(gruposCull);
cull.setPipeline(pOclusion);  cull.setBindGroup(0, gOclusion);
cull.dispatchWorkgroups(gruposCull);
cull.setPipeline(pScan);      cull.setBindGroup(0, gScan);
cull.dispatchWorkgroups(gruposScan);
cull.setPipeline(pArgs);      cull.setBindGroup(0, gArgs);
cull.dispatchWorkgroups(1);
cull.end();

const render = encoder.beginRenderPass(descriptorRender);
render.setPipeline(pipeline);
render.setBindGroup(0, grupoEscena);
render.setVertexBuffer(0, megaVertices);
render.setIndexBuffer(megaIndices, 'uint32');
for (let b = 0; b < numLotes; b++) {
  render.drawIndexedIndirect(args, b * 20);    // 20 bytes por bloque
}
render.end();

device.queue.submit([encoder.finish()]);
