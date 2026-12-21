// INNECESARIO Y DAÑINO: serializa CPU y GPU sin ganar nada.
device.queue.submit([cbComputo]);
await device.queue.onSubmittedWorkDone();
device.queue.submit([cbRender]);
