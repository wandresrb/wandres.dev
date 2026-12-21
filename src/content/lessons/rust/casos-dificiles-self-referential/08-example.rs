// Con typed-arena: todos los nodos comparten 'arena, asi que las referencias mutuas son legales.
// let arena = typed_arena::Arena::new();
// let a: &Nodo = arena.alloc(Nodo::nuevo());
// let b: &Nodo = arena.alloc(Nodo::nuevo());
// a y b viven ambos en 'arena; pueden referenciarse sin que ninguno cuelgue antes que el otro.
