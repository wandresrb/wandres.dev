-- Idempotente: la misma cadena siempre devuelve el mismo id
local ns = vim.api.nvim_create_namespace("miplugin.inline")

vim.api.nvim_buf_set_extmark(0, ns, 3, 0, { hl_group = "Comment" })
vim.api.nvim_buf_set_extmark(0, ns, 7, 0, { hl_group = "Comment" })

-- Y en cualquier otro archivo del proyecto:
local mismo = vim.api.nvim_create_namespace("miplugin.inline")
assert(mismo == ns)
