// build.rs
fn main() {
    println!("cargo:rustc-link-lib=m");                       // enlaza libm
    println!("cargo:rustc-link-search=native=/usr/local/lib"); // donde buscarla
}
