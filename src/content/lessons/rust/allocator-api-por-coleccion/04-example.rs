#![feature(allocator_api)]

use std::alloc::System;

// El allocator es parte del TIPO de la coleccion.
let mut v: Vec<i32, System> = Vec::new_in(System);
v.push(1);
v.push(2);

let b: Box<i32, System> = Box::new_in(42, System);

// Sin _in, se usa Global, que enruta al #[global_allocator].
let normal: Vec<i32> = Vec::new(); // equivale a Vec<i32, Global>
