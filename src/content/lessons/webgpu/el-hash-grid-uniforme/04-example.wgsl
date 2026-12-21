const P1: u32 = 73856093u;
const P2: u32 = 19349663u;
const P3: u32 = 83492791u;

fn hashCelda(c: vec3i, tabla: u32) -> u32 {
  let h = (bitcast<u32>(c.x) * P1)
        ^ (bitcast<u32>(c.y) * P2)
        ^ (bitcast<u32>(c.z) * P3);
  return h % tabla;
}
