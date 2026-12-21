rustup default stable            # canal por defecto
rustup toolchain install nightly # añade nightly sin quitar stable
rustup update                    # actualiza todas las toolchains
rustup toolchain list            # qué tienes instalado
cargo +nightly build             # usa nightly puntualmente con +canal
