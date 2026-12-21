const ORIGEN   : f32 = 1.0 / 32.0;
const ESCALA_F : f32 = 1.0 / 65536.0;
const ESCALA_I : f32 = 256.0;

fn desplazarOrigen(p: vec3<f32>, n: vec3<f32>) -> vec3<f32> {
let oi = vec3<i32>(ESCALA_I * n);
let pi = vec3<f32>(
    bitcast<f32>(bitcast<i32>(p.x) + select(oi.x, -oi.x, p.x < 0.0)),
    bitcast<f32>(bitcast<i32>(p.y) + select(oi.y, -oi.y, p.y < 0.0)),
    bitcast<f32>(bitcast<i32>(p.z) + select(oi.z, -oi.z, p.z < 0.0)),
);
// Cerca de cero la representacion entera se vuelve densisima: alli si vale un epsilon fijo.
return select(pi, p + ESCALA_F * n, abs(p) < vec3<f32>(ORIGEN));
}
