setmetatable(_G, {
  __index = function(_, k) error("lectura de global no declarada: " .. k, 2) end,
  __newindex = function(t, k, v) error("creacion de global: " .. k, 2) end,
})
