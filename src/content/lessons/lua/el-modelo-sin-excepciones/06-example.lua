-- La pila existe aqui dentro, y solo aqui
local ok, informe = xpcall(nivel1, function(err)
  return debug.traceback(err, 2)   -- ve todos los marcos del fallo
end)

-- Aqui fuera ya no queda nada que inspeccionar
local ok2, err2 = pcall(nivel1)
