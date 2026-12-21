use std::{env, fs, path::Path};

fn main() {
    // Recompila solo si cambia esta entrada, no en cada build:
    println!("cargo::rerun-if-changed=plantillas/tabla.txt");

    // Genera codigo en OUT_DIR para incluirlo desde el crate:
    let salida = env::var("OUT_DIR").unwrap();
    let destino = Path::new(&salida).join("tabla.rs");
    fs::write(&destino, "pub const N: usize = 256;").unwrap();

    // Enlaza una libreria nativa y define un cfg a medida:
    println!("cargo::rustc-link-lib=z");
    println!("cargo::rustc-cfg=tiene_zlib");
}
