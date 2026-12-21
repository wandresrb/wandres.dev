// Pesos de un kernel gaussiano: no hay forma de hacer esto con override.
const PESOS = array<f32, 5>(0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);

// Un patron de muestreo.
const POISSON = array<vec2f, 4>(
  vec2f(-0.94201624, -0.39906216),
  vec2f( 0.94558609, -0.76890725),
  vec2f(-0.09418410, -0.92938870),
  vec2f( 0.34495938,  0.29387760),
);

// Un valor derivado de otras constantes.
const TAU : f32 = 6.283185307179586;
const MEDIO_TAU : f32 = TAU * 0.5;
