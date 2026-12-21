-- Estas formas imprimen lo mismo
vim.print(vim.api.nvim_get_mode())
-- :lua vim.print(vim.api.nvim_get_mode())
-- :lua= vim.api.nvim_get_mode()

-- Cuantas funciones expone la API y cuales hablan de buffers
local nombres = vim.tbl_keys(vim.api)
print(#nombres)

local de_buffer = vim.iter(nombres)
  :filter(function(n) return n:match("^nvim_buf_") end)
  :totable()
table.sort(de_buffer)
vim.print(de_buffer)
