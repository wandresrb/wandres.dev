let mut c = Contador { n: 0 };
let solo_leer = &c;          // prestamo compartido: acceso de solo lectura
let escribir = &mut c;       // error[E0502]: no se puede prestar `c` como
                             // mutable porque sigue prestado en solo_leer
