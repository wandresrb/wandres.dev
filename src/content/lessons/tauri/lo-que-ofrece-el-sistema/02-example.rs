// estable, legible por el usuario en la app de llaveros de su sistema, y con sitio
// para más de un secreto por cuenta
const SERVICIO: &str = "dev.wandres.miapp";
const SERVICIO_REFRESCO: &str = "dev.wandres.miapp.refresh";

let entrada = keyring::Entry::new(SERVICIO, &usuario.email)?;
