local padre = { nombre = "raiz" }
local hijo  = { nombre = "hoja" }
padre.hijo  = hijo
hijo.padre  = padre        -- ciclo perfecto, natural, correcto

padre, hijo = nil, nil     -- nadie los alcanza ya
collectgarbage("collect")  -- Lua los libera sin despeinarse
