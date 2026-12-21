let a = String::from("x");
let b = a;                       // move: reubicado por la asignacion
tragar(b);                       // move: reubicado al pasar por valor
let v = devolver();              // move: reubicado al retornar

let mut lista = vec![uno()];
lista.push(dos());               // el Vec puede realojar: reubica TODO su contenido
std::mem::swap(&mut x, &mut y);  // reubica intercambiando dos valores
let z = std::mem::replace(&mut r, otro()); // reubica sacando el viejo
