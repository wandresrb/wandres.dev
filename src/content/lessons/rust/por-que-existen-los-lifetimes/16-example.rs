// Estas dos firmas generan CÓDIGO MÁQUINA IDÉNTICO:
fn con_lifetime<'a>(x: &'a i32) -> &'a i32 { x }
fn sin_lifetime(x: &i32) -> &i32 { x }
// el 'a solo existe para el checker; en el binario no queda ni rastro
