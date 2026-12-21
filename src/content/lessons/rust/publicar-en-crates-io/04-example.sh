cargo login                  # pega el token de crates.io (guardado local)
cargo package                # empaqueta el .crate y verifica que compila aislado
cargo publish --dry-run      # ensaya todo el flujo SIN subir nada
cargo publish                # el acto irreversible: sube la version al registro
