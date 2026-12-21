-- Cuantos disparadores se han registrado en el arranque
print("autocomandos:", #vim.api.nvim_get_autocmds({}))
print("ordenes de usuario:", vim.tbl_count(vim.api.nvim_get_commands({})))
print("mapeos en modo normal:", #vim.api.nvim_get_keymap("n"))
