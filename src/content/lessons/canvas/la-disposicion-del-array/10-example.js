const normal = new Uint8Array(1);
const saturado = new Uint8ClampedArray(1);

normal[0] = 300;    console.log(normal[0]);    // 44  (300 mod 256)
saturado[0] = 300;  console.log(saturado[0]);  // 255 (recortado)

normal[0] = -20;    console.log(normal[0]);    // 236 (envuelve)
saturado[0] = -20;  console.log(saturado[0]);  // 0   (recortado)

saturado[0] = 127.6; console.log(saturado[0]); // 128 (redondeo al par mas cercano)
