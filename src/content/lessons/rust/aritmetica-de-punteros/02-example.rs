let v = [10_i32, 20, 30, 40];
let base: *const i32 = v.as_ptr();
unsafe {
    let tercero = base.add(2);          // avanza 2 elementos = 8 bytes
    assert_eq!(*tercero, 30);

    let fin = base.add(4);              // uno-mas-alla del final: legal formarlo
    // let _ = *fin;                     // pero dereferenciarlo seria UB

    let dist = fin.offset_from(base);   // distancia en elementos
    assert_eq!(dist, 4);
}
