// Colores, normales o pesos en el rango [0,1]: 4 bytes en vez de 16.
let empaquetado: u32 = pack4x8unorm(vec4f(r, g, b, a));
let recuperado: vec4f = unpack4x8unorm(empaquetado);
