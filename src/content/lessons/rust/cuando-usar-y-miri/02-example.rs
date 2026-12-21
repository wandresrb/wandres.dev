// MAL: unsafe para callar un error que no se entendio.
fn mal(v: &mut Vec<i32>) {
    let a = &mut v[0];
    let b = unsafe { &mut *(a as *mut i32) }; // dos &mut al mismo i32
    *a += 1;
    *b += 1;                                   // UB latente por aliasing
}
