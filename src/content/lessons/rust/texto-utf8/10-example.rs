let s = "café";
let por_char = s.chars().nth(1);       // Option<char>, explícitamente O(n)
let por_byte = s.as_bytes()[1];        // u8 crudo, explícitamente por byte
let recorte  = &s[0..3];               // &str: corte por RANGO de bytes, no índice suelto
