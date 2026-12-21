vim.api.nvim_create_user_command("TSErrores", function()
  local parser = vim.treesitter.get_parser(0)
  if not parser then
    return vim.notify("este buffer no tiene parser")
  end
  local raiz = parser:parse()[1]:root()
  if not raiz:has_error() then
    return vim.notify("arbol limpio")
  end
  for nodo in raiz:iter_children() do
    if nodo:has_error() then
      vim.notify("rama con error en la linea " .. (nodo:start() + 1))
    end
  end
end, {})
