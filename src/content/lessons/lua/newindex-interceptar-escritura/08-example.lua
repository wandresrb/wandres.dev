local almacen = setmetatable({}, {__mode = "k"})   -- claves débiles: sin fugas

local meta = {
  __index    = function(p, k) return almacen[p][k] end,
  __newindex = function(p, k, v) almacen[p][k] = v end,
  __len      = function(p) return #almacen[p] end,
}

local function envolver(t)
  local p = setmetatable({}, meta)
  almacen[p] = t
  return p
end
