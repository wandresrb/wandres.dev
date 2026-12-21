local function valoresSeguros(raiz)
  local co = coroutine.create(function() enOrden(raiz) end)
  local guardia = setmetatable({}, {
    __close = function() coroutine.close(co) end,
  })
  return function()
    local ok, v = coroutine.resume(co)
    if not ok then error(v, 0) end
    return v
  end, nil, nil, guardia            -- el cuarto valor cierra la corrutina
end
