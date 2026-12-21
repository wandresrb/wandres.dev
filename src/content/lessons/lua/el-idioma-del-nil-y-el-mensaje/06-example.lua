-- Si buscar devuelve nil y un mensaje, esta linea no distingue nada
local x, y = buscar(mapa, objetivo)
if x then usar(x, y) end          -- y es la coordenada o el mensaje de error
