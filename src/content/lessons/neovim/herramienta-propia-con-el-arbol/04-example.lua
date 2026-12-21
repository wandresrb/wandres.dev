local function analizar(buf)
  -- get_parser devuelve nil si no hay parser; no lanza excepcion,
  -- asi que ni pcall ni ninguna opcion de silenciado hacen falta.
  local parser = vim.treesitter.get_parser(buf)
  if not parser then return {} end

  local q = query_de(parser:lang())
  if not q then return {} end

  local root = parser:parse()[1]:root()
  local funciones, ramas = {}, {}
  for id, nodo in q:iter_captures(root, buf) do
    local sr, sc, er, ec = nodo:range()
    local destino = q.captures[id] == "funcion" and funciones or ramas
    destino[#destino + 1] = { sr = sr, sc = sc, er = er, ec = ec }
  end

  for _, f in ipairs(funciones) do
    f.complejidad = 1                       -- un camino base, mas una por rama contenida
    for _, r in ipairs(ramas) do
      if r.sr >= f.sr and r.er <= f.er then f.complejidad = f.complejidad + 1 end
    end
  end
  return funciones
end
