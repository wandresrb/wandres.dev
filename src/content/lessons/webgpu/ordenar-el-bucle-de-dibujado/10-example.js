// Opacos:      [pass=0][pipeline][material][profundidad ascendente]
// Transparentes:[pass=1][profundidad descendente][pipeline][material]
function claveOpaco(pipeline, material, z) {
  const zq = Math.min(0xff, Math.max(0, z * 255)) | 0;      // cerca -> 0
  return (0 << 28) | (pipeline << 20) | (material << 8) | zq;
}
function claveTransparente(pipeline, material, z) {
  const zq = 0xfff - (Math.min(0xfff, Math.max(0, z * 4095)) | 0); // lejos -> 0
  return (1 << 28) | (zq << 16) | (pipeline << 8) | material;
}
