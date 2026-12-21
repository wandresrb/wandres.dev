fn partir(v: &mut [i32], mitad: usize) -> (&mut [i32], &mut [i32]) {
    unsafe { (&mut v[..mitad], &mut v[mitad..]) }
}
