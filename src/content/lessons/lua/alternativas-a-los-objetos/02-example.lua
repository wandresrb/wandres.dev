local Motor = {}
Motor.__index = Motor

function Motor.nuevo(cv) return setmetatable({ cv = cv, en_marcha = false }, Motor) end
function Motor:arrancar() self.en_marcha = true ; return self end

local Coche = {}
Coche.__index = Coche

function Coche.nuevo(cv)
  return setmetatable({ motor = Motor.nuevo(cv) }, Coche)
end

function Coche:arrancar()
  self.motor:arrancar()      -- delegación visible en el código
  return self
end
