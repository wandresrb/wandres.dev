let config = std::fs::read_to_string("config.toml").unwrap();  // panic si el fichero no esta
let puerto: u16 = env_var.parse().unwrap();                    // panic si no es un numero
