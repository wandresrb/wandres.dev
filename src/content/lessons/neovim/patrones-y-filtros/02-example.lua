local grupo = vim.api.nvim_create_augroup("dios_patrones", { clear = true })

-- Sin barra: casa contra el nombre final, en cualquier directorio
vim.api.nvim_create_autocmd("BufWritePre", {
  group = grupo,
  pattern = "*.lua",
  callback = function(args) vim.print("cualquier Lua: " .. args.file) end,
})

-- Con barra: casa contra la ruta completa expandida.
-- El * inicial cubre el prefijo (/home/tu-usuario/…): sin el, no casa nada.
vim.api.nvim_create_autocmd("BufWritePre", {
  group = grupo,
  pattern = "*/nvim/lua/*.lua",
  callback = function(args) vim.print("solo mi config: " .. args.file) end,
})

-- Lista de patrones: la union de todos ellos
vim.api.nvim_create_autocmd("BufWritePre", {
  group = grupo,
  pattern = { "*.ts", "*.tsx", "*.js", "*.jsx" },
  callback = function(args) vim.lsp.buf.format({ bufnr = args.buf }) end,
})
