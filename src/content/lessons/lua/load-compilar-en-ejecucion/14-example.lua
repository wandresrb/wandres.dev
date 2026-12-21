local function ejecutar(fuente, nombre, entorno)
  local chunk, err = load(fuente, nombre, "t", entorno)
  if not chunk then
    return nil, "compilacion: " .. err
  end
  local ok, resultado = pcall(chunk)
  if not ok then
    return nil, "ejecucion: " .. tostring(resultado)
  end
  return resultado
end
