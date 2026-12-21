# Ejecutar Miri bajo el modelo tradicional de Stacked Borrows
cargo +nightly miri test

# Evaluar bajo el modelo de Tree Borrows (estándar moderno)
MIRIFLAGS="-Zmiri-tree-borrows" cargo +nightly miri test
