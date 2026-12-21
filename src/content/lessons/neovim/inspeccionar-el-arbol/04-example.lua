-- Volcar en bruto todo lo que afecta a la posicion del cursor
vim.print(vim.inspect_pos())

-- Comprobar si hay arbol y de que lenguaje es.
-- get_parser devuelve nil (y un mensaje) cuando no puede crear el parser:
-- no lanza excepcion, asi que se comprueba con un if, no con pcall.
local parser, err = vim.treesitter.get_parser(0)
print(parser and parser:lang() or err)
