// Diagnóstico honesto: vuelca el contrato real con el que estás trabajando.
function volcarLimites(device: GPUDevice) {
  const filas: Record<string, number> = {};
  for (const clave in device.limits) {
    const valor = (device.limits as unknown as Record<string, number>)[clave];
    if (typeof valor === 'number') filas[clave] = valor;
  }
  console.table(filas);
  console.log('adaptador:', device.adapterInfo.vendor,
              device.adapterInfo.architecture,
              'fallback:', device.adapterInfo.isFallbackAdapter);
}
