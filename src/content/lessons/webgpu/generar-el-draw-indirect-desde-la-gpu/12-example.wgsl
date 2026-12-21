struct Instancia {
  modelo   : mat4x4<f32>,
  color    : vec4<f32>,
  material : u32,
  relleno  : vec3<u32>,
};

@group(0) @binding(0) var<uniform>       camara     : Camara;
@group(0) @binding(1) var<storage, read> instancias : array<Instancia>;
@group(0) @binding(2) var<storage, read> visibles   : array<u32>;

struct Salida {
  @builtin(position) pos   : vec4<f32>,
  @location(0)       color : vec4<f32>,
};

@vertex
fn vs(
  @location(0) posLocal : vec3<f32>,
  @builtin(instance_index) ii : u32,
) -> Salida {
  // La indireccion clave: instance_index va de 0 a instanceCount-1 y la lista
  // compactada lo traduce al indice real dentro del buffer de instancias.
  let inst = instancias[visibles[ii]];

  var s : Salida;
  s.pos   = camara.viewProj * inst.modelo * vec4<f32>(posLocal, 1.0);
  s.color = inst.color;
  return s;
}
