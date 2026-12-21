local a = dofile("geometria.lua")
local b = dofile("geometria.lua")
print(a == b)                      --> false: dos tablas distintas

local c = require("geometria")
local d = require("geometria")
print(c == d)                      --> true: el mismo valor
