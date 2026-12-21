const a = device.createRenderPipeline({ layout: 'auto', /* ... */ });
const b = device.createRenderPipeline({ layout: 'auto', /* ... */ }); // mismo módulo

const grupo = device.createBindGroup({ layout: a.getBindGroupLayout(0), entries });

pass.setPipeline(b);
pass.setBindGroup(0, grupo);  // error de validación: layout incompatible
pass.draw(3);
