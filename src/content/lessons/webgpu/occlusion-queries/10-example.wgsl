struct Camara { viewProj: mat4x4f }
struct Volumen { centro: vec3f, radio: f32 }

@group(0) @binding(0) var<uniform> camara: Camara;
@group(0) @binding(1) var<storage, read> volumenes: array<Volumen>;

const MARGEN: f32 = 1.15;   // 15% de holgura, ver la seccion de latencia

@vertex
fn vs(@location(0) esquina: vec3f,
      @builtin(instance_index) ii: u32) -> @builtin(position) vec4f {
  let v = volumenes[ii];
  return camara.viewProj * vec4f(v.centro + esquina * v.radio * MARGEN, 1.0);
}

@fragment
fn fs() -> @location(0) vec4f {
  return vec4f(0.0);          // writeMask 0: nunca llega al attachment
}
