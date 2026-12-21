let mut n = 5_i32;
let p: *mut i32 = &raw mut n;

let dir: usize = p.addr();              // procedencia estricta: solo la direccion
let pc: *const i32 = p.cast_const();    // mut a const
let otro: *const u8 = p.cast();         // reinterpreta el tipo apuntado

let r: &mut i32 = unsafe { &mut *p };   // puntero a referencia: unsafe
*r += 1;
assert_eq!(n, 6);
