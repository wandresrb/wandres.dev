-- correcto: quiero saber si hay un manejador que invocar
local h = manejadores[evento]
if h then h(datos) end

-- correcto: quiero saber si la clave existe, aunque valga false
if config.depurar ~= nil then aplicar(config.depurar) end

-- casi siempre incorrecto: comparar con true
if config.depurar == true then end   -- descarta 1, "si" y cualquier otro verdadero
