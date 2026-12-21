local NADA = {}                       -- centinela único, imposible de confundir

local function memoizar_con_nil(f)
  local almacen = setmetatable({}, {
    __index = function(t, k)
      local v = f(k)
      rawset(t, k, v == nil and NADA or v)
      return rawget(t, k)
    end,
  })
  return function(k)
    local v = almacen[k]
    if v ~= NADA then return v end
  end
end
