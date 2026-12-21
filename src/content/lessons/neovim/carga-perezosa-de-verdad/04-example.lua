-- MAL: el require se ejecuta al leer la especificacion, en cada arranque
{ "un/plugin", opts = { icono = require("un.plugin.iconos").defecto } }

-- BIEN: la funcion se evalua solo cuando el plugin se carga de verdad
{ "un/plugin", opts = function() return { icono = require("un.plugin.iconos").defecto } end }
