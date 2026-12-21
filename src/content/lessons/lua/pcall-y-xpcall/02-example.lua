local function nivel3() error("fallo profundo") end
local function nivel2() nivel3() end
local function nivel1() nivel2() end

local ok, rastro = xpcall(nivel1, debug.traceback)
print(rastro)
-- archivo.lua:1: fallo profundo
-- stack traceback:
--   [C]: in function 'error'
--   archivo.lua:1: in upvalue 'nivel3'
--   archivo.lua:2: in upvalue 'nivel2'
--   archivo.lua:3: in function <archivo.lua:3>
--   [C]: in function 'xpcall'
--   ...
