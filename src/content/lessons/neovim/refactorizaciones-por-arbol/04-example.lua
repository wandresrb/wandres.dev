local function renombrar_local(nuevo)
  local buf = vim.api.nvim_get_current_buf()
  local nodo = vim.treesitter.get_node()
  if not nodo then return end
  local nombre = vim.treesitter.get_node_text(nodo, buf)

  local parser = vim.treesitter.get_parser(buf)
  if not parser then return end
  local root = parser:parse()[1]:root()
  local q = vim.treesitter.query.get(parser:lang(), "locals")
  if not q then return end

  local rangos = {}
  for id, n in q:iter_captures(root, buf) do
    local cap = q.captures[id]
    if (cap:find("definition") or cap:find("reference"))
      and vim.treesitter.get_node_text(n, buf) == nombre then
      rangos[#rangos + 1] = { n:range() }
    end
  end

  -- clave: de abajo arriba, para que ningun rango se invalide al editar
  table.sort(rangos, function(a, b)
    if a[1] ~= b[1] then return a[1] > b[1] end
    return a[2] > b[2]
  end)
  for _, r in ipairs(rangos) do
    vim.api.nvim_buf_set_text(buf, r[1], r[2], r[3], r[4], { nuevo })
  end
end
