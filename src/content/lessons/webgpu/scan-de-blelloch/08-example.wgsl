const TAM: u32 = 256u;          // invocaciones por workgroup
const N:   u32 = 2u * TAM;      // 512 elementos por bloque
const NEUTRO: f32 = 0.0;
fn comb(a: f32, b: f32) -> f32 { return a + b; }

struct Params { conteo: u32 };
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read>       entrada: array<f32>;
@group(0) @binding(2) var<storage, read_write> salida:  array<f32>;
@group(0) @binding(3) var<storage, read_write> sumas:   array<f32>;   // total por bloque

var<workgroup> buf: array<f32, N>;

@compute @workgroup_size(TAM)
fn scanBloque(@builtin(local_invocation_index) li: u32,
              @builtin(workgroup_id)          wid: vec3u) {

  let base = wid.x * N;
  let i0 = base + li;
  let i1 = base + li + TAM;

  // Carga de dos elementos por invocacion, con relleno neutro.
  var v0 = NEUTRO;
  var v1 = NEUTRO;
  if (i0 < params.conteo) { v0 = entrada[i0]; }
  if (i1 < params.conteo) { v1 = entrada[i1]; }
  buf[li]       = v0;
  buf[li + TAM] = v1;

  // --- Barrido ascendente ---
  var offset: u32 = 1u;
  for (var d: u32 = N >> 1u; d > 0u; d >>= 1u) {
    workgroupBarrier();
    if (li < d) {
      let ai = offset * (2u * li + 1u) - 1u;
      let bi = offset * (2u * li + 2u) - 1u;
      buf[bi] = comb(buf[ai], buf[bi]);
    }
    offset <<= 1u;
  }

  // El total del bloque esta en la ultima posicion. Se guarda y se
  // sustituye por el neutro para arrancar el barrido descendente.
  workgroupBarrier();
  if (li == 0u) {
    sumas[wid.x] = buf[N - 1u];
    buf[N - 1u] = NEUTRO;
  }

  // --- Barrido descendente ---
  for (var d: u32 = 1u; d < N; d <<= 1u) {
    offset >>= 1u;
    workgroupBarrier();
    if (li < d) {
      let ai = offset * (2u * li + 1u) - 1u;
      let bi = offset * (2u * li + 2u) - 1u;
      let t = buf[ai];
      buf[ai] = buf[bi];
      buf[bi] = comb(t, buf[bi]);
    }
  }
  workgroupBarrier();

  if (i0 < params.conteo) { salida[i0] = buf[li]; }
  if (i1 < params.conteo) { salida[i1] = buf[li + TAM]; }
}
