let nulo: *mut u8 = std::ptr::null_mut();
let inventado = 0xDEAD_BEEF_usize as *const u32;   // legal de construir
assert!(nulo.is_null());
assert!(!inventado.is_null());
