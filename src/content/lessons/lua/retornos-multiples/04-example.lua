local function tres() return 1, 2, 3 end

-- ULTIMA de la lista: se expande a todo
local a, b, c = tres()          --> 1  2  3
print(tres())                   --> 1  2  3
local t = { tres() }            --> t tiene 3 elementos

-- INTERIOR de la lista: se recorta a uno
local x, y = tres(), 99         --> x vale 1, y vale 99
print(tres(), "fin")            --> 1  fin
local u = { tres(), tres() }    --> 4 elementos: 1, 1, 2, 3

-- ENVUELTA EN PARENTESIS: se recorta a uno, aunque sea la ultima
print((tres()))                 --> 1
local w = { (tres()) }          --> 1 elemento

-- Combinaciones que conviene leer despacio
print("n:", tres())             --> n:  1  2  3
print(tres(), tres())           --> 1  1  2  3
local p = { tres(), n = 0 }     --> el campo con nombre no cierra la lista
