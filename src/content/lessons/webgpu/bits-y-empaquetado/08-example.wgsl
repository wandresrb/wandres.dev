let color = vec4f(1.0, 0.5, 0.25, 1.0);
let empaquetado = pack4x8unorm(color);      // 0xff4080ff aproximadamente
let recuperado = unpack4x8unorm(empaquetado);
