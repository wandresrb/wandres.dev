use std::sync::Mutex;

let m = Mutex::new(String::new());

let mut g = m.lock().unwrap();
g.push_str("hola");
drop(g);                 // liberacion explicita y TEMPRANA
// aqui la cerradura ya esta libre; g no existe

let g2 = m.lock().unwrap();
println!("{}", *g2);     // g2 se liberara al final del bloque
