// Tres referencias, tres regiones potencialmente distintas:
fn suma(a: &i32, b: &i32, c: &i32) -> i32 { a + b + c }
// el compilador razona: fn suma<'a, 'b, 'c>(a: &'a i32, b: &'b i32, c: &'c i32)
// ninguna región se ata a otra porque la salida `i32` no es una referencia
