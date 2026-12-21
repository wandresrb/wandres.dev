#![feature(allocator_api)]
use bumpalo::Bump;

let arena = Bump::new();
// Ambas colecciones extraen memoria de la MISMA arena, via &arena.
let mut nombres: Vec<u32, &Bump> = Vec::new_in(&arena);
let mut edades:  Vec<u32, &Bump> = Vec::new_in(&arena);
nombres.push(1);
edades.push(30);
// Al soltar la arena, toda su memoria se libera de golpe.
