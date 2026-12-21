local function manejadorSeguro(err)
  local ok, texto = pcall(tostring, err)          -- tostring puede lanzar
  if not ok then texto = "error no representable" end
  local ok2, rastro = pcall(debug.traceback, texto, 2)
  return ok2 and rastro or texto
end
