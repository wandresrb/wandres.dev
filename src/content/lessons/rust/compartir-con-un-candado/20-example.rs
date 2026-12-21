let mut g = visitas.lock().unwrap();
let actual = *g;
*g = actual + 1;
