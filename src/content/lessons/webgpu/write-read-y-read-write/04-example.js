const RW_NUCLEO = new Set(['r32uint', 'r32sint', 'r32float']);
const RW_TIER2 = new Set([
  'r8unorm', 'r8uint', 'r8sint',
  'rgba8unorm', 'rgba8uint', 'rgba8sint',
  'r16uint', 'r16sint', 'r16float',
  'rgba16uint', 'rgba16sint', 'rgba16float',
  'rgba32uint', 'rgba32sint', 'rgba32float',
]);

function admiteReadWrite(device, formato) {
  if (!navigator.gpu.wgslLanguageFeatures.has(
        'readonly_and_readwrite_storage_textures')) return false;
  if (RW_NUCLEO.has(formato)) return true;
  return RW_TIER2.has(formato) && device.features.has('texture-formats-tier2');
}
