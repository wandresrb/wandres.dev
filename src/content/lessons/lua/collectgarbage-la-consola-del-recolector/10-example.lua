-- Lua 5.5: un parametro por nombre, devuelve el valor previo.
local pausa_original = collectgarbage("param", "pause")
collectgarbage("param", "pause", 400)    -- esperar a cuadruplicar la memoria

-- ... seccion que asigna mucho y libera casi todo ...

collectgarbage("param", "pause", pausa_original)   -- restaurar siempre
