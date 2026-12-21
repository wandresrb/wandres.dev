// i32 no contiene referencias: sobrevive a cualquier region, incluso 'static.
fn _a<'a>(_x: &'a i32) {}          // exige i32: 'a  -> trivialmente cierto

// Un tipo que guarda una referencia 'b solo sobrevive a 'a si 'b: 'a.
struct Vista<'b> { s: &'b str }
fn _b<'a, 'b>(_v: &'a Vista<'b>) {} // el compilador asume Vista<'b>: 'a, es decir 'b: 'a
