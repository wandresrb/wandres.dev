use std::cell::Cell;

let c = Cell::new(5);

c.set(10);                       // sobrescribe: mete un valor nuevo
let x = c.get();                 // saca una COPIA del valor actual -> 10
let viejo = c.replace(20);       // devuelve el anterior (10) y guarda 20
let n = c.take();                // deja Default::default() y devuelve lo que habia (20)
assert_eq!((x, viejo, n), (10, 10, 20));
assert_eq!(c.get(), 0);          // take dejo el 0 por defecto
