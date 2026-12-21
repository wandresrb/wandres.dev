var<private> semilla : u32;

// PCG de 32 bits: un paso de LCG y una permutacion de salida (xorshift-multiply-xorshift).
fn pcgHash(v: u32) -> u32 {
  let estado  = v * 747796405u + 2891336453u;
  let palabra = ((estado >> ((estado >> 28u) + 4u)) ^ estado) * 277803737u;
  return (palabra >> 22u) ^ palabra;
}

fn sembrar(indicePixel: u32, indiceFrame: u32) {
  semilla = pcgHash(pcgHash(indicePixel) + indiceFrame);
}

fn siguiente() -> u32 {
  semilla = semilla * 747796405u + 2891336453u;
  let palabra = ((semilla >> ((semilla >> 28u) + 4u)) ^ semilla) * 277803737u;
  return (palabra >> 22u) ^ palabra;
}

fn aleatorio() -> f32 {
  return f32(siguiente()) * 2.3283064365386963e-10;   // 1 / 2^32
}
