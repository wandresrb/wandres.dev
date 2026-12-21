let x = 10_i32;
let p: *const i32 = &x;          // coercion implicita
let p2 = &x as *const i32;       // conversion explicita
let mut y = 20_i32;
let pm = &mut y as *mut i32;     // desde una referencia mutable
