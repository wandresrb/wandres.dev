local acciones = {
  abrir  = function(arg) return "abriendo " .. arg end,
  cerrar = function(arg) return "cerrando " .. arg end,
  listar = function()    return "listado completo" end,
}

local function despachar(nombre, arg)
  local f = acciones[nombre]
  if not f then return nil, "accion desconocida: " .. nombre end
  return f(arg)
end
