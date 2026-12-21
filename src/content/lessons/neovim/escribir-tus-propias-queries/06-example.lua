-- La modeline funciona igual dentro de una cadena: con ';; extends',
-- Neovim antepone todo lo que aporta el runtimepath y luego concatena esto.
vim.treesitter.query.set("lua", "highlights", [[
;; extends

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z_0-9]+$")
  (#set! priority 105))
]])

-- Sin modeline, la cadena SUSTITUYE a todo lo demas, igual que un fichero sin ella
vim.treesitter.query.set("mi_dsl", "highlights", "(identifier) @variable")

-- Que ficheros componen hoy la query, y en que orden
vim.print(vim.treesitter.query.get_files("lua", "highlights"))
