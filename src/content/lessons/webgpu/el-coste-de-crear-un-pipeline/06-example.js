function crearCacheDePipelines(device) {
  const cache = new Map();
  const idsLayout = new WeakMap();
  let siguienteId = 0;

  // Los layouts se identifican por objeto, no por contenido:
  // dos layouts estructuralmente iguales NO son intercambiables.
  function idDeLayout(layout) {
    if (layout === 'auto') return 'auto';
    let id = idsLayout.get(layout);
    if (id === undefined) { id = `pl${siguienteId++}`; idsLayout.set(layout, id); }
    return id;
  }

  function clave(d) {
    return JSON.stringify({
      layout: idDeLayout(d.layout),
      vs: [d.vertex.module.label, d.vertex.entryPoint, d.vertex.constants,
           d.vertex.buffers],
      fs: d.fragment && [d.fragment.module.label, d.fragment.entryPoint,
                         d.fragment.constants, d.fragment.targets],
      primitive: d.primitive, depthStencil: d.depthStencil,
      multisample: d.multisample,
    });
  }

  return async function obtener(descriptor) {
    const k = clave(descriptor);
    let p = cache.get(k);
    if (!p) {
      p = device.createRenderPipelineAsync(descriptor);   // guardamos la promesa
      cache.set(k, p);
    }
    return p;
  };
}
