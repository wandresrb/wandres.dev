const enc = device.createCommandEncoder();

enc.clearBuffer(bufConteos);            // el buffer entero a cero

const cp = enc.beginComputePass();
cp.setPipeline(pipeContar);
cp.setBindGroup(0, bgContar);
cp.dispatchWorkgroups(Math.ceil(N / 64));
cp.end();
