local caja = setmetatable({}, { __mode = "v" })   -- valores debiles

do
  local objeto = { nombre = "efimero" }
  caja[1] = objeto
  print(caja[1] ~= nil)        -- true, objeto sigue vivo por la local
end

collectgarbage("collect")
print(caja[1] ~= nil)          -- false, la entrada desaparecio sola
