// build.rs
use std::{env, path::PathBuf};

fn main() {
    println!("cargo:rustc-link-lib=foo");   // enlaza libfoo
    let bindings = bindgen::Builder::default()
        .header("wrapper.h")                 // cabecera que incluye lo que quieres
        .generate()
        .expect("no se pudieron generar los bindings");
    let salida = PathBuf::from(env::var("OUT_DIR").unwrap());
    bindings.write_to_file(salida.join("bindings.rs")).unwrap();
}
