unsafe fn leer_en(p: *const i32, i: usize) -> i32 {
    unsafe { *p.add(i) }
}

fn main() {
    let v = [10, 20, 30];
    println!("{}", leer_en(v.as_ptr(), 2));
}
