@group(0) @binding(3) var<storage, read>       desplaz: array<u32>;   // scan de conteos
@group(0) @binding(4) var<storage, read_write> destClaves: array<u32>;
@group(0) @binding(5) var<storage, read_write> destCargas: array<u32>;
@group(0) @binding(6) var<storage, read>       cargas: array<u32>;

var<workgroup> inicio: array<u32, CUBOS>;

@compute @workgroup_size(WG)
fn dispersar(@builtin(global_invocation_id) gid: vec3u,
             @builtin(local_invocation_index) t: u32,
             @builtin(workgroup_id) wid: vec3u) {
  let i = gid.x;

  // Relleno con el centinela maximo: cae siempre en el ultimo cubo y
  // detras de los elementos reales, asi que no altera sus rangos.
  var k: u32 = 0xffffffffu;
  var c: u32 = 0u;
  if (i < p.conteo) { k = claves[i]; c = cargas[i]; }
  claveL[t] = k;
  cargaL[t] = c;
  if (t < CUBOS) { inicio[t] = 0u; }
  workgroupBarrier();

  // Cuatro particiones de un bit: el bloque queda ordenado por el digito.
  particion(t, p.bitBase + 0u);
  particion(t, p.bitBase + 1u);
  particion(t, p.bitBase + 2u);
  particion(t, p.bitBase + 3u);

  // Primera posicion local de cada digito. El bloque ya esta ordenado,
  // asi que basta detectar el cambio respecto al vecino anterior.
  let d = (claveL[t] >> p.bitBase) & (CUBOS - 1u);
  if (t > 0u) {
    let dPrev = (claveL[t - 1u] >> p.bitBase) & (CUBOS - 1u);
    if (d != dPrev) { inicio[d] = t; }
  }
  workgroupBarrier();

  let rango = t - inicio[d];
  let base  = desplaz[d * p.numBloques + wid.x];
  if (claveL[t] != 0xffffffffu || i < p.conteo) {
    destClaves[base + rango] = claveL[t];
    destCargas[base + rango] = cargaL[t];
  }
}
