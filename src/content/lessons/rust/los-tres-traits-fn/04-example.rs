let saludo = String::from("hola");

// Solo LEE saludo  ->  implementa Fn, FnMut y FnOnce
let leer = || println!("{saludo}");

// MUTA saludo      ->  implementa FnMut y FnOnce (no Fn)
let mut anadir = || saludo.push('!');

// CONSUME saludo   ->  implementa solo FnOnce
let consumir = || { let s = saludo; s.len() };
