local function solo_lectura (t)
  return setmetatable({}, {
    __index = t,
    __newindex = function () error("entorno de solo lectura", 2) end,
    __metatable = false,              -- impide getmetatable y setmetatable
    __len = function () return #t end,
  })
end
