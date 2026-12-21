// forzar una recarga completa desde un plugin cuando el cambio no es intercambiable
this.environment.hot.send({ type: "full-reload" });
