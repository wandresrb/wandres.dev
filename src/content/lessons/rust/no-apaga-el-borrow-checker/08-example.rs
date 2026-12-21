fn dos_vistas(buf: &mut [u8]) {
    let n = buf.len();
    let p = buf.as_mut_ptr();
    // SAFETY: las dos mitades no se solapan, asi que los &mut derivados son unicos.
    let (a, b) = unsafe {
        (
            std::slice::from_raw_parts_mut(p, n / 2),
            std::slice::from_raw_parts_mut(p.add(n / 2), n - n / 2),
        )
    };
    a[0] = 1;
    b[0] = 2;   // legal: a y b jamas tocan la misma celda
}
