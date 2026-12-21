device.queue.submit([commandBuffer]);
await device.queue.onSubmittedWorkDone();
console.log('la GPU ha terminado todo lo enviado hasta el submit anterior');
