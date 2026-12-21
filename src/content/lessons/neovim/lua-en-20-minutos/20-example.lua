local t = { dividir(17, 5) }        --> { 3, 2 }   ultima posicion: expande
local u = { dividir(17, 5), 99 }    --> { 3, 99 }  posicion intermedia: trunca
local v = (dividir(17, 5))          --> 3          los parentesis truncan
local x, y, z = dividir(17, 5)      --> 3, 2, nil  el ajuste rellena
