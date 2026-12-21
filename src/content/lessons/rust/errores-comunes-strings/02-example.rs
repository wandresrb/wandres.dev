let s = String::from("café");
// let c = s[0];        // ERROR E0277: String no implementa Index<usize>
// let mal = &s[0..3];  // compila, pero &"café"[0..4] haría panic: no es char boundary

let primero = s.chars().next();     // Option<char>: Some('c')
let seguro = s.get(0..3);           // Option<&str>: corte COMPROBADO, None si parte un char
