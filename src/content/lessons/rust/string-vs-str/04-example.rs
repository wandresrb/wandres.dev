let mut s = String::with_capacity(8);  // reserva 8 bytes por adelantado, longitud 0
s.push_str("hola");                     // cabe: no realoja
println!("len {} / cap {}", s.len(), s.capacity()); // len 4 / cap 8
s.push_str(" y mucho más texto");       // no cabe: realoja a un buffer mayor y copia
