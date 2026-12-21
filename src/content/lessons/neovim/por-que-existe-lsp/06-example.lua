-- El aislamiento es observable: el proceso se puede inspeccionar y reiniciar
-- sin que la sesion de edicion se entere de nada.
for _, cliente in ipairs(vim.lsp.get_clients()) do
  print(cliente.name, cliente.id, cliente.root_dir)
end

vim.api.nvim_create_user_command("LspReiniciar", function()
  for _, c in ipairs(vim.lsp.get_clients({ bufnr = 0 })) do
    c:stop()
  end
  vim.defer_fn(function() vim.cmd("edit") end, 200)
end, {})
