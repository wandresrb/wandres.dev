struct Camara {
  origen      : vec3<f32>,
  tanMitadFov : f32,        // tan(fovY / 2)
  derecha     : vec3<f32>,
  aspecto     : f32,        // ancho / alto
  arriba      : vec3<f32>,
  frame       : u32,
  adelante    : vec3<f32>,
  muestras    : u32,
};

struct Rayo {
  origen : vec3<f32>,
  dir    : vec3<f32>,
};

@group(0) @binding(0) var<uniform> cam : Camara;

fn generarRayo(px: vec2<u32>, dims: vec2<u32>, jitter: vec2<f32>) -> Rayo {
  // uv en [0,1): el jitter reparte la muestra dentro del pixel.
  let uv  = (vec2<f32>(px) + jitter) / vec2<f32>(dims);
  // ndc en [-1,1). La fila 0 de la textura es la de arriba: y se invierte.
  let ndc = vec2<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);

  let x = ndc.x * cam.aspecto * cam.tanMitadFov;
  let y = ndc.y * cam.tanMitadFov;

  return Rayo(cam.origen, normalize(cam.derecha * x + cam.arriba * y + cam.adelante));
}
