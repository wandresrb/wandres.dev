use std::ffi::CString;

fn main() {
    let nombre = String::from("Ada");
    println!("{:?}", CString::new(nombre));
    println!("{:?}", CString::new("a\0b"));
}
