fn split_at_mut<T>(slice: &mut [T], mid: usize) -> (&mut [T], &mut [T]) {
    let len = slice.len();
    let ptr = slice.as_mut_ptr();
    assert!(mid <= len); // la invariante que hace sound al nucleo
    unsafe {
        // SAFETY: mid <= len, luego las dos mitades son disjuntas y caben
        // dentro del slice original; no hay solapamiento ni acceso fuera de rango
        (
            std::slice::from_raw_parts_mut(ptr, mid),
            std::slice::from_raw_parts_mut(ptr.add(mid), len - mid),
        )
    }
}
