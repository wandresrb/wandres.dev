-- cola.lua
local setmetatable = setmetatable
local M = {}

local Cola = {}          -- tipo privado: no se exporta
Cola.__index = Cola

function Cola:meter(v)
  self.ultimo = self.ultimo + 1
  self[self.ultimo] = v
end

function Cola:sacar()
  if self.primero > self.ultimo then return nil end
  local v = self[self.primero]
  self[self.primero], self.primero = nil, self.primero + 1
  return v
end

function M.nueva()
  return setmetatable({ primero = 1, ultimo = 0 }, Cola)
end

return M
