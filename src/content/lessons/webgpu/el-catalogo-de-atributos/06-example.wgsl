struct Bloque2 {
  @size(16) v : vec3f,   // ocupa 16 aunque un vec3f mida 12
  f : f32,               // offset 16, no 12
};                       // SizeOf 32
