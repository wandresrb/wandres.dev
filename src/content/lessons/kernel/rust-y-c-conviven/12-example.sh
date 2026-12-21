# Habilitar Rust en la configuracion y compilar con la toolchain LLVM
make LLVM=1 rustavailable      # comprueba que la toolchain Rust esta lista
make menuconfig                # General setup -> Rust support
make LLVM=1 -j$(nproc)
