local fuente = table.concat(piezas)
if os.getenv("VOLCAR_GENERADO") then
  local ruta = "/tmp/generado-" .. nombre .. ".lua"
  local h = assert(io.open(ruta, "w")); h:write(fuente); h:close()
  return loadfile(ruta, "t", entorno)      -- lineas y puntos de ruptura reales
end
return load(fuente, "=generado:" .. nombre, "t", entorno)
