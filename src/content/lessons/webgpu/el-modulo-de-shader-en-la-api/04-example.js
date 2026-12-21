device.pushErrorScope('validation');
const modulo = device.createShaderModule({ label: 'gbuffer opaco', code: fuente });
const error = await device.popErrorScope();
if (error) console.error('[gbuffer opaco]', error.message);
