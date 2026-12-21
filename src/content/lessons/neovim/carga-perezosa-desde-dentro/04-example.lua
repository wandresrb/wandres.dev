-- MAL: importar todo el arbol al cargar el modulo raiz
local ventana = require("pico.ventana")
local historial = require("pico.historial")
local exportar = require("pico.exportar")   -- pesado, se usa una vez al mes

-- BIEN: acceso indirecto que carga cada submodulo la primera vez que se toca
local M = setmetatable({}, {
  __index = function(t, clave)
    local ok, mod = pcall(require, "pico." .. clave)
    if not ok then return nil end
    rawset(t, clave, mod)                   -- memoriza: el coste se paga una vez
    return mod
  end,
})

function M.abrir(args)
  return M.ventana.crear(M.config.get(), args)   -- carga pico.ventana aqui mismo
end
