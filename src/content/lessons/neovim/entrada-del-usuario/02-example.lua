vim.ui.select({ "reiniciar", "recargar", "detener" }, {
  prompt = "Accion sobre el servidor:",
  kind = "servidor.accion",
  format_item = function(item) return "→ " .. item end,
}, function(eleccion, indice)
  if eleccion == nil then return end          -- el usuario cancelo
  vim.notify(("elegido %s en la posicion %d"):format(eleccion, indice))
end)

vim.ui.input({
  prompt = "Nombre del modulo: ",
  default = "nuevo",
  completion = "file",
}, function(texto)
  if texto == nil or texto == "" then return end
  crear_modulo(texto)
end)
