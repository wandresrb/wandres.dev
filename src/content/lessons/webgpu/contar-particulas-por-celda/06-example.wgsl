struct Diagnostico { maxPorCelda: atomic<u32>, desbordes: atomic<u32> };
@group(0) @binding(5) var<storage, read_write> diag: Diagnostico;

const CAPACIDAD: u32 = 64u;

  // ... dentro de contar():
  let previo = atomicAdd(&conteos[c], 1u);
  atomicMax(&diag.maxPorCelda, previo + 1u);
  if (previo + 1u > CAPACIDAD) { atomicAdd(&diag.desbordes, 1u); }
