-- Quiero los servidores por defecto Y el mio:
local cfg = vim.deepcopy(defecto)
vim.list_extend(cfg.srv, { "clangd" })   -- cfg.srv = { "lua_ls", "clangd" }
