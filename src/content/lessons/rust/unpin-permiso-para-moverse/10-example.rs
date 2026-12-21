use std::pin::Pin;
use std::marker::PhantomPinned;

// Mundo Unpin: todo permitido, sin unsafe
let mut n = 10_i32;
let p = Pin::new(&mut n);         // compila: i32 es Unpin
let r: &mut i32 = p.get_mut();    // compila: recuperas el &mut gratis
*r += 1;

// Mundo !Unpin: las mismas llamadas dejan de estar disponibles
struct Nudo { _fija: PhantomPinned }
let mut nudo = Nudo { _fija: PhantomPinned };
// let p = Pin::new(&mut nudo);   // ERROR: Nudo no es Unpin, Pin::new no aplica
// let r = p.get_mut();           // ERROR: get_mut seguro exige Unpin
// Para pinchar un Nudo hay que usar Box::pin, pin!, o new_unchecked (unsafe).
