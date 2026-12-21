const adapter = await navigator.gpu.requestAdapter();

const compresion = ['texture-compression-astc',
                    'texture-compression-bc',
                    'texture-compression-etc2'].filter((f) => adapter.features.has(f));

const device = await adapter.requestDevice({ requiredFeatures: compresion });

function familiaPreferida(device) {
  if (device.features.has('texture-compression-astc')) return 'astc';
  if (device.features.has('texture-compression-bc'))   return 'bc';
  if (device.features.has('texture-compression-etc2')) return 'etc2';
  return null;                                          // sin compresión
}

const SUFIJOS = { astc: '.astc.ktx2', bc: '.bc7.ktx2', etc2: '.etc2.ktx2' };
const familia = familiaPreferida(device);
const url = familia ? `/tex/madera${SUFIJOS[familia]}` : '/tex/madera.png';
