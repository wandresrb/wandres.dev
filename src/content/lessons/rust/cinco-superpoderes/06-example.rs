static mut CONTADOR: u32 = 0;

unsafe {
    let p = &raw mut CONTADOR;   // no `&mut CONTADOR`: en 2024 es error
    *p += 1;
}
