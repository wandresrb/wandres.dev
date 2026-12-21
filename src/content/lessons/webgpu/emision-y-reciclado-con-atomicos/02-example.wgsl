struct Params {
  capacidad:  u32,
  h:          f32,
  tiempo:     f32,
  semilla:    u32,
};
@group(0) @binding(0) var<uniform> p: Params;

struct Contadores {
  presupuesto: atomic<u32>,   // cuantas se pueden emitir este frame
  vivas:       atomic<u32>,   // cuantas hay vivas al terminar
};
@group(0) @binding(1) var<storage, read_write> cont: Contadores;

struct Particula { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };
@group(0) @binding(2) var<storage, read_write> parts: array<Particula>;

fn hash(x0: u32) -> u32 {
  var x = x0 * 747796405u + 2891336453u;
  x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  return (x >> 22u) ^ x;
}
fn aleatorio(s: u32) -> f32 { return f32(hash(s)) * (1.0 / 4294967296.0); }

fn nacer(indice: u32, semilla: u32) -> Particula {
  let a = aleatorio(semilla)       * 6.2831853;
  let r = aleatorio(semilla + 1u)  * 0.35;
  let v = aleatorio(semilla + 2u)  * 5.0 + 3.0;
  var q: Particula;
  q.pos  = vec3f(cos(a) * r, 0.0, sin(a) * r);
  q.vel  = vec3f(cos(a) * 0.4, v, sin(a) * 0.4);
  q.vida = 1.5 + aleatorio(semilla + 3u) * 2.0;
  q.masa = 0.6 + aleatorio(semilla + 4u) * 0.8;
  return q;
}

@compute @workgroup_size(64)
fn actualizar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.capacidad) { return; }

  var q = parts[i];

  if (q.vida <= 0.0) {
    // Reservar una unidad del presupuesto. El valor antiguo dice si
    // quedaba: si era cero, no habia, y hay que devolver la reserva.
    let antes = atomicSub(&cont.presupuesto, 1u);
    if (antes == 0u) {
      atomicAdd(&cont.presupuesto, 1u);      // deshacer el desbordamiento
      parts[i] = q;
      return;
    }
    q = nacer(i, hash(i ^ p.semilla));
  } else {
    q.vel = q.vel + vec3f(0.0, -9.81, 0.0) * p.h - q.vel * (0.2 * p.h);
    q.pos = q.pos + q.vel * p.h;
    q.vida = q.vida - p.h;
  }

  if (q.vida > 0.0) { atomicAdd(&cont.vivas, 1u); }
  parts[i] = q;
}
