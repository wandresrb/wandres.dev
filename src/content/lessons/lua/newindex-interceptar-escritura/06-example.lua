local esquema = {
  nombre  = function(v) return type(v) == "string" and #v > 0 end,
  edad    = function(v) return math.type(v) == "integer" and v >= 0 end,
  correo  = function(v) return type(v) == "string" and v:find("@", 1, true) ~= nil end,
}

local function persona()
  local campos = {}
  return setmetatable({}, {
    __index = campos,
    __newindex = function(_, k, v)
      local valida = esquema[k]
      if not valida then
        error("campo no declarado: " .. tostring(k), 2)
      elseif not valida(v) then
        error("valor invalido para " .. k .. ": " .. tostring(v), 2)
      end
      campos[k] = v            -- escritura directa en el almacén, no en el proxy
    end,
    __pairs = function() return next, campos, nil end,
  })
end

local p = persona()
p.nombre = "Ada"                 -- correcto
p.edad = 36                      -- correcto
p.edad = -1                      --> error: valor invalido para edad: -1
p.telefono = "555"               --> error: campo no declarado: telefono
