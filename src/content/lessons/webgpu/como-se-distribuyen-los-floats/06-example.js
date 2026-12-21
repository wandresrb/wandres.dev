const buffer = new ArrayBuffer(4);
const f32 = new Float32Array(buffer);
const u32 = new Uint32Array(buffer);

function bits(x) {
  f32[0] = x;
  return '0x' + u32[0].toString(16).toUpperCase().padStart(8, '0');
}

// El escalon real: escribe x, incrementa su patron de bits en uno,
// y mide cuanto ha subido el valor. Solo valido para x positivo y finito.
function escalon(x) {
  f32[0] = Math.fround(x);
  const antes = f32[0];
  u32[0] += 1;
  return f32[0] - antes;
}

for (const m of [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7]) {
  console.log(String(m).padStart(9), bits(m), escalon(m).toExponential(4));
}
// 1  0x3F800000  1.1921e-7
// 10  0x41200000  9.5367e-7
// 100  0x42C80000  7.6294e-6
// 1000  0x447A0000  6.1035e-5
// 10000  0x461C4000  9.7656e-4
// 100000  0x47C35000  7.8125e-3
// 1000000  0x49742400  6.2500e-2
// 10000000  0x4B189680  1.0000e+0
