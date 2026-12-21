let y = 10;
let sumar = |x| x + y;

// El compilador fabrica, aproximadamente, esto:
struct SumarAnon<'a> { y: &'a i32 }   // captura y por referencia
// e implementa Fn(i32) -> i32 llamando a  self.y + x
