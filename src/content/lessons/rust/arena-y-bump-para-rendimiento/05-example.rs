use bumpalo::Bump;

let arena = Bump::new();

let x: &mut u64 = arena.alloc(42);        // asigna avanzando el puntero
let s: &str = arena.alloc_str("hola");    // cadena copiada en la arena
let nodo = arena.alloc([0u8; 256]);       // un bloque grande, mismo coste O(1)

// ... miles de arena.alloc, sin un solo free individual ...

drop(arena);                              // toda la memoria vuelve de golpe
