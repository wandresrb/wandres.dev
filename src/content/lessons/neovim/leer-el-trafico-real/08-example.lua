-- Diagnostico en cuatro pasos, en el orden que importa.
local cs = vim.lsp.get_clients({ bufnr = 0 })
if #cs == 0 then
  vim.print("sin cliente: revisa cmd, filetypes y root_markers")
else
  for _, c in ipairs(cs) do
    vim.print({
      nombre = c.name,
      inicializado = c.initialized,
      raiz = c.root_dir,
      peticiones_vivas = vim.tbl_count(c.requests or {}),
      metodos = vim.tbl_count(c.server_capabilities or {}),
    })
  end
end
