local function crearVentana(opciones)
  opciones = opciones or {}
  local visible = opciones.visible or true   -- BUG: siempre true
  return { visible = visible }
end

print(crearVentana({ visible = false }).visible)   --> true, se ignoro la peticion
