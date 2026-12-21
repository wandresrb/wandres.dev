const pipelines = await Promise.all(
variantes.map((cfg) => device.createRenderPipelineAsync({ ...descriptor, fragment: { ...frag, constants: cfg } }))
);
