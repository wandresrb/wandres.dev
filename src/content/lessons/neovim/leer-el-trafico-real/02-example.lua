-- Nivel de detalle: "off", "error", "warn", "info", "debug", "trace".
vim.lsp.set_log_level("debug")

-- Donde escribe, sin adivinar rutas.
print(vim.lsp.get_log_path())

-- Abrirlo en una ventana sin salir del editor.
vim.api.nvim_create_user_command("LspLog", function()
  vim.cmd("tabnew " .. vim.lsp.get_log_path())
  vim.opt_local.wrap = false
end, {})
