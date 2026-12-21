local ruta = vim.fn.expand("%:p:h")                 -- cadena, sin sorpresas
local archivos = vim.fn.glob("*.lua", false, true)  -- lista -> tabla de Lua

-- Lua no distingue lista vacia de diccionario vacio; Vimscript si
vim.fn.type({})                -- 3: la tabla vacia cruza como LISTA
vim.fn.type(vim.empty_dict())  -- 4: marcada como diccionario

-- v:null no es nil: llega como vim.NIL y sobrevive dentro de tablas
