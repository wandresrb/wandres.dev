use core::ffi::c_int;

unsafe extern "C" {
    fn abs(input: c_int) -> c_int;
}

fn main() {
    let x: c_int = -42;
    let y = unsafe { abs(x) };   // la llamada exige unsafe
    println!("|{x}| = {y}");
}
