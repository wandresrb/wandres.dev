const WGSL_MIP = `
struct Salida {
  @builtin(position) pos : vec4<f32>,
  @location(0)       uv  : vec2<f32>,
};

@vertex
fn vs(@builtin(vertex_index) i : u32) -> Salida {
  // Triángulo que cubre toda la pantalla, sin vertex buffer.
  var pos = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));
  var s : Salida;
  s.pos = vec4<f32>(pos[i], 0.0, 1.0);
  s.uv  = pos[i] * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5, 0.5);
  return s;
}

@group(0) @binding(0) var origen : texture_2d<f32>;
@group(0) @binding(1) var muestreo : sampler;

@fragment
fn fs(entrada : Salida) -> @location(0) vec4<f32> {
  return textureSample(origen, muestreo, entrada.uv);
}
`;

function crearGeneradorDeMips(device) {
  const modulo = device.createShaderModule({ label: 'mipmap', code: WGSL_MIP });
  const sampler = device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
  const pipelines = new Map();   // un pipeline por formato de destino

  function pipelineDe(formato) {
    let p = pipelines.get(formato);
    if (!p) {
      p = device.createRenderPipeline({
        label: `mipmap ${formato}`,
        layout: 'auto',
        vertex:   { module: modulo, entryPoint: 'vs' },
        fragment: { module: modulo, entryPoint: 'fs', targets: [{ format: formato }] },
        primitive: { topology: 'triangle-list' },
      });
      pipelines.set(formato, p);
    }
    return p;
  }

  return function generar(textura, { capas = 1 } = {}) {
    const pipeline = pipelineDe(textura.format);
    const encoder = device.createCommandEncoder({ label: 'generar mipmaps' });

    for (let capa = 0; capa < capas; capa++) {
      for (let nivel = 1; nivel < textura.mipLevelCount; nivel++) {
        const grupo = device.createBindGroup({
          layout: pipeline.getBindGroupLayout(0),
          entries: [
            { binding: 0, resource: textura.createView({
                dimension: '2d',
                baseMipLevel: nivel - 1, mipLevelCount: 1,
                baseArrayLayer: capa,    arrayLayerCount: 1,
              }) },
            { binding: 1, resource: sampler },
          ],
        });

        const pass = encoder.beginRenderPass({
          colorAttachments: [{
            view: textura.createView({
              dimension: '2d',
              baseMipLevel: nivel, mipLevelCount: 1,
              baseArrayLayer: capa, arrayLayerCount: 1,
            }),
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [0, 0, 0, 0],
          }],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, grupo);
        pass.draw(3);
        pass.end();
      }
    }

    device.queue.submit([encoder.finish()]);
  };
}
