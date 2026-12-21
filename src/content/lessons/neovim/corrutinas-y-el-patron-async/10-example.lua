local leer_fichero = async(function(ruta)
  local err, fd = esperar(uv.fs_open, ruta, "r", 438)
  if err then error(err) end
  local _, stat = esperar(uv.fs_fstat, fd)
  local _, datos = esperar(uv.fs_read, fd, stat.size, 0)
  esperar(uv.fs_close, fd)
  vim.schedule(function() vim.notify(#datos .. " bytes") end)
end)

leer_fichero("/tmp/datos.txt")
