table.insert(package.searchers, 2, function(nombre)
  local fuente = mi_repositorio[nombre]
  if not fuente then
    return "\n\tno esta en el repositorio en memoria"
  end
  return assert(load(fuente, "@" .. nombre)), ":memoria:"
end)
