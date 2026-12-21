let x = 2.0;            // f64 por defecto
let y: f32 = 3.14;     // simple precisión, explícita
let inf = f64::INFINITY;
let nan = f64::NAN;
assert!(nan != nan);    // NaN nunca es igual a sí mismo (¡ni a NaN!)
