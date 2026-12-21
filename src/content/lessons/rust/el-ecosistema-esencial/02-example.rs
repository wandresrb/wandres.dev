use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
struct Config { host: String, puerto: u16 }

let c = Config { host: "localhost".into(), puerto: 8080 };
let json = serde_json::to_string(&c)?;            // a JSON
let vuelta: Config = serde_json::from_str(&json)?; // y de vuelta
let toml = toml::to_string(&c)?;                   // el MISMO tipo, otro formato
