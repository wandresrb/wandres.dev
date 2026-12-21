local ok, err = pcall(nivel1)
if not ok then
  print(debug.traceback(err))   -- el rastro es el de AQUI, no el del fallo
end
