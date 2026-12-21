const REQUISITOS = ['float32-filterable'];
const MEJORAS = ['timestamp-query', 'shader-f16', 'texture-compression-bc'];

const faltan = REQUISITOS.filter((f) => !adapter.features.has(f));
if (faltan.length) {
  return { ok: false, motivo: 'requisitos', faltan };
}

const device = await adapter.requestDevice({
  requiredFeatures: [...REQUISITOS, ...MEJORAS.filter((f) => adapter.features.has(f))],
});
