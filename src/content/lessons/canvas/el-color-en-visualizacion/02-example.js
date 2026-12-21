// Interpolacion en sRGB: el punto medio entre azul y amarillo sale gris sucio
const medio = `rgb(${(0 + 255) / 2}, ${(0 + 255) / 2}, ${(255 + 0) / 2})`;

// Interpolacion en un espacio perceptual: el punto medio conserva la luminosidad
const medioBueno = 'color-mix(in oklch, #0000ff, #ffff00)';
