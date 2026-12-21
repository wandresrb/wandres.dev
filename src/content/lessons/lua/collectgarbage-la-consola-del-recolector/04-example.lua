-- Medida honesta de memoria viva: recoger primero, contar despues.
local function memoria_viva()
  collectgarbage("collect")
  collectgarbage("collect")   -- la segunda limpia lo resucitado por finalizadores
  return collectgarbage("count")
end
