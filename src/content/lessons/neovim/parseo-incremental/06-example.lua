local parser = assert(vim.treesitter.get_parser(0))
parser:parse()          -- solo las regiones de rango vacio: tipicamente la raiz
parser:parse(true)      -- forzar el buffer entero, puede ser lento
parser:parse({ 0, 200 })-- un rango concreto, o una lista de rangos ordenada

-- Con callback: asincrono. El primer argumento es el error, el segundo los arboles.
parser:parse(true, function(err, arboles)
if err then return end
vim.notify("arbol listo: " .. #arboles)
end)
