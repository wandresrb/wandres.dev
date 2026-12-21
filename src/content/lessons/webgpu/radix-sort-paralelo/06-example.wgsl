var<workgroup> claveL: array<u32, WG>;
var<workgroup> cargaL: array<u32, WG>;
var<workgroup> sBuf:   array<u32, 2u * WG>;
var<workgroup> sTotal: u32;

// Scan exclusivo de un valor por invocacion. Deja el total en sTotal.
fn scanExclusivo(t: u32, v: u32) -> u32 {
  var lee: u32 = 0u;
  var esc: u32 = WG;
  sBuf[lee + t] = v;
  workgroupBarrier();
  for (var d: u32 = 1u; d < WG; d <<= 1u) {
    var r = sBuf[lee + t];
    if (t >= d) { r = r + sBuf[lee + t - d]; }
    sBuf[esc + t] = r;
    workgroupBarrier();
    let x = lee; lee = esc; esc = x;
  }
  if (t == WG - 1u) { sTotal = sBuf[lee + t]; }
  var e: u32 = 0u;
  if (t > 0u) { e = sBuf[lee + t - 1u]; }
  workgroupBarrier();
  return e;
}

// Particion estable del bloque por el bit b.
fn particion(t: u32, b: u32) {
  let k = claveL[t];
  let c = cargaL[t];
  let uno = (k >> b) & 1u;

  let prefCeros = scanExclusivo(t, 1u - uno);
  let totalCeros = sTotal;

  var destino = prefCeros;
  if (uno == 1u) { destino = totalCeros + (t - prefCeros); }

  claveL[destino] = k;
  cargaL[destino] = c;
  workgroupBarrier();
}
