local function cargarPerfil(usuario)
  local ok, err = pcall(leerFichero, rutaDe(usuario))
  if not ok then
    error(string.format("al cargar el perfil de %s: %s", usuario, tostring(err)), 0)
  end
end
