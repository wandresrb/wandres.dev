// Kernel A rellena args; kernel B lo consume. Todo en el mismo submit.
const pass = enc.beginComputePass();
pass.setPipeline(preparar);
pass.setBindGroup(0, bgPreparar);
pass.dispatchWorkgroups(1);
pass.setPipeline(procesar);
pass.setBindGroup(0, bgProcesar);
pass.dispatchWorkgroupsIndirect(argsDispatch, 0);
pass.end();
