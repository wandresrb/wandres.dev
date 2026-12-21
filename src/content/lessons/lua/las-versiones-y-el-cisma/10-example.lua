-- la FFI de LuaJIT: la frontera con C deja de tener coste de escritura
local ffi = require("ffi")
ffi.cdef[[
  int puts(const char *s);
]]
ffi.C.puts("sin una linea de codigo de enlace")
