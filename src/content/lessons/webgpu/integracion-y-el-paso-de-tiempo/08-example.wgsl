struct Params {
  conteo: u32,
  h:      f32,          // paso de simulacion, en segundos
  tiempo: f32,
  _r:     f32,
};
@group(0) @binding(0) var<uniform> p: Params;

struct Particula { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };
@group(0) @binding(1) var<storage, read_write> parts: array<Particula>;

const G: vec3f = vec3f(0.0, -9.81, 0.0);
const ARRASTRE: f32 = 0.12;
const VEL_MAX: f32 = 60.0;

fn aceleracion(q: Particula) -> vec3f {
  // Gravedad mas arrastre lineal. El arrastre estabiliza el integrador.
  return G - q.vel * ARRASTRE;
}

@compute @workgroup_size(64)
fn integrar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }

  var q = parts[i];
  if (q.vida <= 0.0) { return; }

  // Euler semi-implicito: primero la velocidad, luego la posicion.
  q.vel = q.vel + aceleracion(q) * p.h;

  // Saturar la velocidad evita que un paso grande mande la particula
  // al infinito y con ella el resto del sistema si hay interaccion.
  let v = length(q.vel);
  if (v > VEL_MAX) { q.vel = q.vel * (VEL_MAX / v); }

  q.pos = q.pos + q.vel * p.h;

  // Rebote contra el suelo con perdida de energia.
  if (q.pos.y < 0.0) {
    q.pos.y = -q.pos.y * 0.4;
    q.vel.y = -q.vel.y * 0.4;
    q.vel = vec3f(q.vel.x * 0.85, q.vel.y, q.vel.z * 0.85);
  }

  q.vida = q.vida - p.h;
  parts[i] = q;
}
