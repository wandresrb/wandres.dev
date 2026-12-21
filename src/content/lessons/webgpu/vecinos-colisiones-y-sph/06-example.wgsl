const H:  f32 = 0.1;                 // radio de suavizado
const H2: f32 = H * H;
const PI: f32 = 3.14159265359;

const MASA:      f32 = 0.02;
const RHO0:      f32 = 1000.0;       // densidad de reposo
const RIGIDEZ:   f32 = 3.0;          // constante de gas
const VISCOSIDAD:f32 = 0.25;

// Nucleo Poly6, para la densidad. Solo depende de la distancia.
const W_POLY6: f32 = 315.0 / (64.0 * PI * H*H*H*H*H*H*H*H*H);
fn poly6(dd: f32) -> f32 {
  let x = H2 - dd;
  if (x <= 0.0) { return 0.0; }
  return W_POLY6 * x * x * x;
}

// Gradiente del nucleo Spiky, para la presion. No se anula en r cero,
// que es exactamente lo que evita que las particulas se apelmacen.
const W_SPIKY: f32 = -45.0 / (PI * H*H*H*H*H*H);
fn gradSpiky(d: vec3f, dist: f32) -> vec3f {
  let x = H - dist;
  if (x <= 0.0) { return vec3f(0.0); }
  return (d / dist) * (W_SPIKY * x * x);
}

// Laplaciano del nucleo de viscosidad.
const W_VISC: f32 = 45.0 / (PI * H*H*H*H*H*H);
fn lapVisc(dist: f32) -> f32 {
  let x = H - dist;
  if (x <= 0.0) { return 0.0; }
  return W_VISC * x;
}
