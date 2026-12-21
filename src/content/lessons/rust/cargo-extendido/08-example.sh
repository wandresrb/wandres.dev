rustup component add clippy rustfmt
cargo clippy -- -D warnings         # lints como errores: imprescindible en CI
cargo fmt --check                   # verifica el formato sin tocar nada
cargo expand                        # muestra el codigo tras expandir las macros
cargo machete                       # dependencias declaradas y jamas usadas
cargo audit                         # vulnerabilidades conocidas via RUSTSEC
cargo semver-checks                 # comprueba que no rompes semver al publicar
