use std::cell::UnsafeCell;

let celda = UnsafeCell::new(10);

let p: *mut i32 = celda.get();     // &self -> *mut i32, esto es seguro...
unsafe {
    *p = 20;                       // ...pero desreferenciar y escribir es UNSAFE
}
assert_eq!(celda.into_inner(), 20);
