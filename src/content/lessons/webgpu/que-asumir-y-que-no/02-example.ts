export async function arrancar(canvas: HTMLCanvasElement) {
  if (!('gpu' in navigator)) {
    return mostrarAviso('Tu navegador no soporta WebGPU.', 'sin-api');
  }

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    return mostrarAviso(
      'Tu equipo no ha podido inicializar la GPU. Prueba a actualizar los ' +
      'controladores de vídeo o a usar otro navegador.',
      'sin-adaptador',
    );
  }

  if (adapter.info.isFallbackAdapter) {
    return mostrarAviso(
      'Tu equipo solo ofrece un adaptador de reserva; la experiencia sería ' +
      'demasiado lenta. Se muestra la versión sencilla.',
      'adaptador-reserva',
    );
  }

  let device: GPUDevice;
  try {
    device = await adapter.requestDevice({
      label: 'principal',
      requiredFeatures: negociarFeatures(adapter),
      requiredLimits: negociarLimites(adapter),
    });
  } catch (e) {
    // Aquí solo se llega por un fallo tuyo: pediste algo sin filtrar.
    console.error('requestDevice ha fallado con la negociación:', e);
    return mostrarAviso('No se ha podido iniciar el motor gráfico.', 'device-ko');
  }

  device.lost.then((info) => {
    if (info.reason !== 'destroyed') {
      console.warn('Dispositivo perdido:', info.reason, info.message);
      arrancar(canvas);
    }
  });

  return iniciarMotor(canvas, device);
}
