-- Comprobación empírica del bytecode; requiere luac
-- luac -l -l archivo.lua  muestra SELF frente a GETFIELD mas MOVE
local function con_azucar(o)  return o:m(1) end
local function sin_azucar(o)  return o.m(o, 1) end
