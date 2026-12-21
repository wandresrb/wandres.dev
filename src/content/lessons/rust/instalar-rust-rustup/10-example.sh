rustup set profile minimal   # solo rustc, cargo y std (ideal en CI)
rustup show                  # toolchain activa, componentes y targets
rustup which cargo           # a qué binario real apunta el proxy
rustup doc --std             # abre la doc de la std, sin conexión
