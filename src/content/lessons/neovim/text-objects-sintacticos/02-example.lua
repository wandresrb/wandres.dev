-- Una query es dato: puedes leerla, parsearla e inspeccionarla desde Lua.
local q = vim.treesitter.query.parse("lua", [[
  ; el nodo entero: nombre, parametros, cuerpo y el end final
  (function_declaration) @function.outer

  ; solo el bloque interior, sin la cabecera ni el cierre
  (function_declaration body: (block) @function.inner)

  ; cada parametro por separado
  (parameters (identifier) @parameter.inner)
]])
