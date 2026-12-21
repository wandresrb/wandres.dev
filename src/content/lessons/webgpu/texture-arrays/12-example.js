// Todas las capas, para muestrear.
const todas = arrayTexturas.createView({ dimension: '2d-array' });

// Una sola capa como textura 2D normal, para renderizar a ella.
const capa3 = arrayTexturas.createView({
  dimension: '2d', baseArrayLayer: 3, arrayLayerCount: 1, mipLevelCount: 1,
});

// Un subrango: las capas 2 a 5 como array de cuatro.
const rango = arrayTexturas.createView({
  dimension: '2d-array', baseArrayLayer: 2, arrayLayerCount: 4,
});
