local function valores_cerrables(raiz)
  local co = coroutine.create(function() recorrer(raiz) end)
  local guarda = setmetatable({}, {
    __close = function() coroutine.close(co) end
  })
  local function siguiente()
    local ok, v = coroutine.resume(co)
    if not ok then error(v, 0) end
    return v
  end
  return siguiente, nil, nil, guarda
end
