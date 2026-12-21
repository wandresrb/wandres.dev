let v = [10_i32, 20, 30, 40];
let base: *const i32 = v.as_ptr();
unsafe {
    let por_bytes = base.byte_add(8);        // 8 bytes = 2 elementos i32
    assert_eq!(*por_bytes, 30);
    let d = por_bytes.offset_from(base);      // resultado en elementos, no en bytes
    assert_eq!(d, 2);
}
