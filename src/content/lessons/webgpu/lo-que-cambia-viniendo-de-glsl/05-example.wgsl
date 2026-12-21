let i : i32 = 3;
let f : f32 = 2.0;

// let mal = i * f;        // ERROR: no hay operador i32 * f32
let bien = f32(i) * f;     // correcto
