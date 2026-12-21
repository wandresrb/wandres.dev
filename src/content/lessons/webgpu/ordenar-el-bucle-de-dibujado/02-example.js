// 4 bits de pass | 8 bits de pipeline | 12 bits de material | 8 bits de malla
function clave(pass, pipeline, material, malla) {
  return ((pass     & 0x0f) << 28)
       | ((pipeline & 0xff) << 20)
       | ((material & 0xfff) << 8)
       | ( malla    & 0xff);
}
