use std::ptr::NonNull;
use std::mem::size_of;

let mut n = 42_i32;
let nn: NonNull<i32> = NonNull::new(&raw mut n).unwrap();  // new devuelve Option
unsafe {
    assert_eq!(*nn.as_ref(), 42);   // as_ref da una &T (cuidado con el lifetime)
    *nn.as_ptr() = 43;               // as_ptr recupera el *mut T
}
assert_eq!(n, 43);

// el nicho: Option sale gratis
assert_eq!(size_of::<Option<NonNull<i32>>>(), size_of::<*mut i32>());
