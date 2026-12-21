local ag = vim.api.nvim_create_augroup("MiPluginColor", { clear = true })

vim.api.nvim_create_autocmd("ColorScheme", {
  group = ag,
  callback = aplicar,
})

aplicar() -- y también ahora, para el esquema ya activo
