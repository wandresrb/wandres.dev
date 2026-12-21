local function abrir(ruta)
  local f <close> = setmetatable({}, {
    __close = function() print("cerrando " .. ruta) end,
  })
  return leer(f)          -- se cierra al salir, incluso si hay un error
end
