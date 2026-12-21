struct Mal {
  activo : f32,       // offset 0,  size  4
  matriz : mat4x4f,   // align 16 -> offset 16   (12 bytes de relleno)
  escala : vec3f,     // align 16 -> offset 80
  tinte  : vec4f,     // align 16 -> offset 96   (4 bytes de relleno)
};                    // SizeOf = roundUp(16, 112) = 112
