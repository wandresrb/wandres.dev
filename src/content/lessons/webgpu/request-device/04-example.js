const deseadas = ['timestamp-query', 'shader-f16', 'texture-compression-bc'];
const concedidas = deseadas.filter((f) => adapter.features.has(f));
const device = await adapter.requestDevice({ requiredFeatures: concedidas });

// Y despues, el codigo consulta que se concedio:
const puedoMedirTiempos = device.features.has('timestamp-query');
