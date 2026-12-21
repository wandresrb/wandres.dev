use std::ffi::c_char;

unsafe extern "C" {
    fn atoi(s: *const c_char) -> u8;
}

fn main() {
    let n = unsafe { atoi(c"300".as_ptr()) };
    println!("{n}");
}
