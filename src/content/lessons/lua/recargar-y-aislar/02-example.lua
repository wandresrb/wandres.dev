local function recargar(nombre)
  package.loaded[nombre] = nil
  return require(nombre)
end
