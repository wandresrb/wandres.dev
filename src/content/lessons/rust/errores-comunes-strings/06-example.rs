struct VistaMal { nombre: &str }         // ERROR E0106: falta lifetime; el campo no posee nada
struct Vista<'a> { nombre: &'a str }     // OK: la vista vive lo que viva el dato prestado
struct Dueno { nombre: String }          // más simple: el struct POSEE su texto, sin lifetimes
