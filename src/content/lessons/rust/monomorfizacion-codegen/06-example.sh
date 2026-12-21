# Emitir el LLVM IR de un crate para inspeccionarlo
cargo +nightly rustc --release -- --emit=llvm-ir
