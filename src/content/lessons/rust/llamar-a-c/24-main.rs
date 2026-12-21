use std::ffi::c_char;

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

fn main() {
    let frase = "hola mundo";
    let saludo: &str = &frase[..4];
    println!("{saludo}");
    let n = unsafe { strlen(saludo.as_ptr() as *const c_char) };
    println!("{n}");
}
