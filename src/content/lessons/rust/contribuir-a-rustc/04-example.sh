# El AST tal como lo produce el parser
rustc +nightly -Zunpretty=ast-tree ejemplo.rs

# El HIR desazucarado: veras el for convertido en loop y match
rustc +nightly -Zunpretty=hir ejemplo.rs

# El MIR: bloques basicos, locales y terminadores
rustc +nightly -Zunpretty=mir ejemplo.rs

# Emitir el MIR a fichero, o el LLVM IR, o el ensamblador
rustc +nightly --emit=mir ejemplo.rs
rustc --emit=llvm-ir ejemplo.rs
rustc --emit=asm ejemplo.rs
