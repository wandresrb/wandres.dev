let origen = [1_u8, 2, 3, 4];
let mut destino = [0_u8; 4];
unsafe {
    std::ptr::copy_nonoverlapping(origen.as_ptr(), destino.as_mut_ptr(), 4);
}
assert_eq!(destino, [1, 2, 3, 4]);
