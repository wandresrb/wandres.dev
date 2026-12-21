-- el mismo problema en los dos mundos
-- con patrones: hay que iterar porque no se puede repetir un bloque
for k, v in ("a=1;b=2"):gmatch("(%w+)=(%w+)") do print(k, v) end

-- con LPeg: la estructura entera se describe y se compone
local lpeg = require "lpeg"
local P, R, C = lpeg.P, lpeg.R, lpeg.C
local nombre = C(R("az", "AZ") ^ 1)
local numero = C(R("09") ^ 1)
local par    = nombre * P "=" * numero
local lista  = par * (P ";" * par) ^ 0      -- repeticion de un bloque entero
print(lista:match("a=1;b=2"))               --> a  1  b  2
