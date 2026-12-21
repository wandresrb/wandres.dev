fn empaquetar(clave12: u32, indice20: u32) -> u32 {
  return (clave12 << 20u) | (indice20 & 0xfffffu);
}
fn indiceDe(v: u32) -> u32 { return v & 0xfffffu; }
