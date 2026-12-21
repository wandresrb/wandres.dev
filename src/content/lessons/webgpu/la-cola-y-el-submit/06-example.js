const cbEscena = grabarEscena(device, estado);
const cbInterfaz = grabarInterfaz(device, estado);
device.queue.submit([cbEscena, cbInterfaz]);
