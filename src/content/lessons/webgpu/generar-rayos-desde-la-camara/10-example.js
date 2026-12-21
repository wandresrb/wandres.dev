const pass = enc.beginComputePass({ label: 'rayos-primarios' });
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(Math.ceil(ancho / 8), Math.ceil(alto / 8));
pass.end();
