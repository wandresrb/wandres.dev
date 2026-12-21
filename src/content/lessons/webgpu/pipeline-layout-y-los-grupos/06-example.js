pass.setPipeline(pipeline);
pass.setBindGroup(0, grupoFrame);
pass.setBindGroup(1, material.grupo);
pass.setBindGroup(2, objeto.grupo);
pass.draw(cuenta);
