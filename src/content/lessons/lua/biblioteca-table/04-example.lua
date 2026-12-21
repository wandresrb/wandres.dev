local origen = { 1, 2, 3, 4, 5 }
local destino = {}
table.move(origen, 2, 4, 1, destino)   --> destino = { 2, 3, 4 }
table.move(origen, 1, 3, 3)            --> origen  = { 1, 2, 1, 2, 3 }
