package.preload["config"] = function(nombre)
  return { entorno = "produccion", pedido_como = nombre }
end

local cfg = require("config")
print(cfg.entorno)        --> produccion
print(cfg.pedido_como)    --> config
