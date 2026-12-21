// A: tabla de 256 entradas en un buffer. Una lectura de VRAM por invocacion.
// Si el indice varia de pixel a pixel, es un fallo de cache disfrazado de optimizacion.
let g = tablaGamma[u32(clamp(x, 0.0, 1.0) * 255.0)];

// B: la formula exacta. Unas diez instrucciones, cero lecturas.
let g = select(1.055 * pow(x, 1.0 / 2.4) - 0.055, x * 12.92, x <= 0.0031308);
