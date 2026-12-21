# La linea base es conservadora; target-cpu=native abre AVX2 o AVX-512 de tu maquina.
RUSTFLAGS="-C target-cpu=native" cargo build --release
