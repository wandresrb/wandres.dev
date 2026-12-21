fn primero_y_resto(v: &mut Vec<i32>) -> (&mut i32, &mut Vec<i32>) {
    let p = v.as_mut_ptr();
    unsafe { (&mut *p, v) }
}
