-- Cuenta los handles vivos del bucle, agrupados por tipo
local cuenta = {}
vim.uv.walk(function(handle)
  local tipo = handle:get_type()
  cuenta[tipo] = (cuenta[tipo] or 0) + 1
end)
print(vim.inspect(cuenta))   -- timer, process, pipe, tcp, async, signal...
