// La GPU empieza la simulacion mientras la CPU prepara el render.
const cbComputo = grabarSimulacion(device);
device.queue.submit([cbComputo]);

const cbRender = grabarRender(device, estado);   // trabajo de CPU considerable
device.queue.submit([cbRender]);
