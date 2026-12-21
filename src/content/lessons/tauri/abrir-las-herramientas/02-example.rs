// compiladas siempre, abiertas solo bajo condición explícita
#[cfg(feature = "devtools")]
{
    if std::env::var("MIAPP_DEVTOOLS").is_ok() || prefs::modo_diagnostico() {
        window.open_devtools();
    }
}
