-- que ficheros aportan la query de resaltado de Lua
vim.print(vim.treesitter.query.get_files("lua", "highlights"))

-- la query ya combinada y compilada que se esta usando
local q = vim.treesitter.query.get("lua", "highlights")
vim.print(q.captures)
