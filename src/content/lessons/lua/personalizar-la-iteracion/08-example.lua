local function filtrar(pred, f, s, ctrl)
  return function()
    while true do
      local k, v = f(s, ctrl)
      if k == nil then return nil end
      ctrl = k                       -- el filtro mantiene su propio control
      if pred(k, v) then return k, v end
    end
  end
end

local function transformar(fn, f, s, ctrl)
  return function()
    local k, v = f(s, ctrl)
    if k == nil then return nil end
    ctrl = k
    return k, fn(k, v)
  end
end
