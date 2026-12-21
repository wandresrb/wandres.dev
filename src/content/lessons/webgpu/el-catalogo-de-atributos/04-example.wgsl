struct Bloque {
  a : f32,              // offset 0
  @align(16) b : f32,   // offset 16 en lugar de 4
};                      // AlignOf 16, SizeOf 32
