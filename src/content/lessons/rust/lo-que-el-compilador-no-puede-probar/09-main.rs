fn main() {
    let mut x = 5;
    let p = &raw mut x;
    unsafe {
        *p += 1;
    }
    println!("{x}");
}
