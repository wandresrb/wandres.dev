struct Params { conteo: u32, celdas: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<uniform> g: Rejilla;

struct Particula { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };
@group(0) @binding(2) var<storage, read>       parts:   array<Particula>;
@group(0) @binding(3) var<storage, read_write> conteos: array<atomic<u32>>;
@group(0) @binding(4) var<storage, read_write> celdaDe: array<u32>;

@compute @workgroup_size(64)
fn contar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }

  let c = indiceCelda(coordCelda(parts[i].pos));

  // Se guarda para no recalcularlo en la fase de dispersion.
  celdaDe[i] = c;
  atomicAdd(&conteos[c], 1u);
}
