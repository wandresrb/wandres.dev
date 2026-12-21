const enc = device.createCommandEncoder();
enc.clearBuffer(bufContadores, 4, 4);

const cp = enc.beginComputePass();
cp.setPipeline(pipeActualizar);
cp.setBindGroup(0, bgSim);
cp.dispatchWorkgroups(Math.ceil(CAPACIDAD / 64));
cp.setPipeline(pipePreparar);
cp.setBindGroup(0, bgPreparar);
cp.dispatchWorkgroups(1);
cp.end();

const rp = enc.beginRenderPass(descriptor);
rp.setPipeline(pipeRender);
rp.setBindGroup(0, bgRender);
rp.drawIndirect(bufArgs, 0);
rp.end();

device.queue.submit([enc.finish()]);
