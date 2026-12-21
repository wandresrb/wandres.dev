-- Consulta desde Lua que nodos pliega tu lenguaje actualmente.
-- Ojo: el lenguaje del parser no siempre coincide con el tipo de archivo.
local lang = vim.treesitter.language.get_lang(vim.bo.filetype)
local q = lang and vim.treesitter.query.get(lang, "folds")
print(q and table.concat(q.captures, ", ") or "sin query de folds")

-- Y de que ficheros sale
vim.print(lang and vim.treesitter.query.get_files(lang, "folds") or {})
