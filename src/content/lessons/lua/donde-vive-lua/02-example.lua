-- el patron del anfitrion, visto desde el lado de Lua
-- 1. el anfitrion expone su mundo como una tabla
local motor = require("motor")

-- 2. el guion registra comportamiento y devuelve el control
motor.on("entidad_dañada", function(entidad, daño)
  if entidad.vida - daño <= 0 then
    motor.reproducir_sonido("muerte")
    return motor.destruir(entidad)
  end
  entidad.vida = entidad.vida - daño
end)
