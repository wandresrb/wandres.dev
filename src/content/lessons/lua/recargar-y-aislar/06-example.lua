local function cargar_aislado(ruta, entorno)
  local chunk, err = loadfile(ruta, "t", entorno)
  if not chunk then return nil, err end
  return chunk()
end
