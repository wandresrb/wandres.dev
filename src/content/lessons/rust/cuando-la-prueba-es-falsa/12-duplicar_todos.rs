fn duplicar_todos(v: &mut [i32]) {
    let p = v.as_mut_ptr();
    for i in 0..=v.len() {
        unsafe {
            *p.add(i) *= 2;
        }
    }
}
