struct Nodo { valor: i32 }

fn consumir(n: Nodo) { /* n se destruye al terminar la funcion */ }

let a = Nodo { valor: 1 };
consumir(a);
// println!("{}", a.valor);   // error de compilacion: valor movido
