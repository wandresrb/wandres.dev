// Cuatro ranuras para dieciseis bytes.
struct Derrochador {
  @builtin(position) clip : vec4f,
  @location(0) profundidad : f32,
  @location(1) niebla      : f32,
  @location(2) oclusion    : f32,
  @location(3) borde       : f32,
};

// Una ranura para los mismos dieciseis bytes.
struct Apretado {
  @builtin(position) clip : vec4f,
  @location(0) varios : vec4f,   // x profundidad, y niebla, z oclusion, w borde
};
