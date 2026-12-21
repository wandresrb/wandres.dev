// El manejador de la aplicación da acceso a la configuración incrustada.
let cfg = app.config();
println!("{} v{}", cfg.product_name.as_deref().unwrap_or("?"), cfg.version.as_deref().unwrap_or("?"));
