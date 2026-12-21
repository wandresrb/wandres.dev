# codigo que se ejecuta al arrancar cualquier interprete
export LUA_INIT='local i = require("inspect"); p = function(x) print(i(x)) end'
# o cargar un archivo entero
export LUA_INIT='@/home/tu/.luarc.lua'
