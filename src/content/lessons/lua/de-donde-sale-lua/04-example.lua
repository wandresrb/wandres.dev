-- esto es a la vez un dato y un programa
local perfil = {
  nombre    = "pozo-7",
  unidades  = "metros",
  tramos    = { 120, 340, 512 },
  activo    = true,
  -- y aqui aparece lo que DEL y SOL no podian hacer
  profundidad_total = (function()
    local total = 0
    for _, t in ipairs { 120, 340, 512 } do total = total + t end
    return total
  end)(),
}
