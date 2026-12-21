setmetatable(_G, {
  __newindex = function(_, k) error("global no declarada: " .. tostring(k), 2) end,
  __index = function(_, k) error("global inexistente: " .. tostring(k), 2) end,
})
