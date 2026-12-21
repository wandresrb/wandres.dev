struct Foco {
  posicion   : vec3f,   // align 16, size 12  -> offset 0
  radio      : f32,     // align  4, size  4  -> offset 12
  color      : vec3f,   // align 16, size 12  -> offset 16
  intensidad : f32,     // align  4, size  4  -> offset 28
  direccion  : vec3f,   // align 16, size 12  -> offset 32
  angulo     : f32,     // align  4, size  4  -> offset 44
};                      // AlignOf = 16, SizeOf = roundUp(16, 48) = 48
