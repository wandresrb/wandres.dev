local function cargar_config(ruta)
  local datos = {}
  local chunk, err = loadfile(ruta, "t", datos)
  if not chunk then return nil, err end
  local ok, e = pcall(chunk)
  if not ok then return nil, e end
  return datos
end
