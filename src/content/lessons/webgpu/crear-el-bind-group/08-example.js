device.pushErrorScope('validation');
const grupo = device.createBindGroup(descriptor);
const error = await device.popErrorScope();
if (error) console.error('bind group inválido:', error.message);
