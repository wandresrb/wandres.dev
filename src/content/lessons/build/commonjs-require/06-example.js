const fs = require("node:fs");

let plugin;
if (process.env.MODO === "extendido") {
  const nombre = elegirPlugin();
  plugin = require(`./plugins/${nombre}.js`);  // ruta dinámica en runtime
}
