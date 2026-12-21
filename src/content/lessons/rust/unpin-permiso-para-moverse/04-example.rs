use std::pin::Pin;

let mut n = 42_i32;                     // i32 es Unpin
let mut p: Pin<&mut i32> = Pin::new(&mut n); // Pin::new: seguro, sin unsafe, porque es Unpin

let r: &mut i32 = p.as_mut().get_mut(); // get_mut: seguro, porque i32 es Unpin
*r += 1;                                // puedes mutarlo y moverlo a placer
