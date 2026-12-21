cargo update                              # recalcula el lock dentro de los rangos
cargo update -p serde --precise 1.0.150   # fija una version puntual
cargo tree -d                             # muestra duplicados: dos mayores del mismo crate
