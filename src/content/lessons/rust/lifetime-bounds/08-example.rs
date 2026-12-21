// Rust moderno: NO hace falta escribir T: 'a. Se infiere del campo.
struct Ref<'a, T> { r: &'a T }

// Antes de la RFC 2093 el compilador exigia la cota explicita:
//   struct Ref<'a, T: 'a> { r: &'a T }
