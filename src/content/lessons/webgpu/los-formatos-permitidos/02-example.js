const STORAGE_NUCLEO = new Set([
  'rgba8unorm', 'rgba8snorm', 'rgba8uint', 'rgba8sint',
  'rgba16uint', 'rgba16sint', 'rgba16float',
  'r32uint', 'r32sint', 'r32float',
  'rg32uint', 'rg32sint', 'rg32float',
  'rgba32uint', 'rgba32sint', 'rgba32float',
]);

const STORAGE_TIER1 = new Set([
  'r8unorm', 'r8snorm', 'r8uint', 'r8sint',
  'rg8unorm', 'rg8snorm', 'rg8uint', 'rg8sint',
  'r16uint', 'r16sint', 'r16float',
  'rg16uint', 'rg16sint', 'rg16float',
  'rgb10a2uint', 'rgb10a2unorm', 'rg11b10ufloat',
  'r16unorm', 'r16snorm', 'rg16unorm', 'rg16snorm',
  'rgba16unorm', 'rgba16snorm',
]);

function admiteStorage(device, formato) {
  if (STORAGE_NUCLEO.has(formato)) return true;
  if (formato === 'bgra8unorm') return device.features.has('bgra8unorm-storage');
  if (STORAGE_TIER1.has(formato)) return device.features.has('texture-formats-tier1');
  return false;
}
