use keyring::Entry;

let entrada = Entry::new("dev.wandres.miapp", "ana@ejemplo.com")?;

entrada.set_password(&testigo)?;          // guardar
let t = entrada.get_password()?;          // leer
entrada.delete_credential()?;             // borrar
