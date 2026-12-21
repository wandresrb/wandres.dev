use std::mem::size_of;
assert_eq!(size_of::<*const i32>(),  size_of::<usize>());       // fino: 1 palabra
assert_eq!(size_of::<*const [i32]>(), 2 * size_of::<usize>());  // gordo: dato y longitud

let v = [1, 2, 3];
let gordo: *const [i32] = std::ptr::slice_from_raw_parts(v.as_ptr(), 3);
assert_eq!(unsafe { (*gordo).len() }, 3);   // la longitud viaja en el puntero
