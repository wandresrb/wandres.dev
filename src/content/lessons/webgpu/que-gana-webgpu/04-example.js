device.pushErrorScope('validation');
const pipeline = device.createRenderPipeline(descriptor);
const err = await device.popErrorScope();
if (err) console.error('el pipeline no es valido:', err.message);
