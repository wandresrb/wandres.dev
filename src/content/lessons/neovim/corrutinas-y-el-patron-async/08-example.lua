local function esperar(fn, ...)
  local co = assert(coroutine.running(), "esperar solo puede llamarse dentro de async")
  local args = { ... }
  args[#args + 1] = function(...)
    local ok, err = coroutine.resume(co, ...)
    if not ok then
      vim.schedule(function() vim.notify(tostring(err), vim.log.levels.ERROR) end)
    end
  end
  fn(unpack(args))
  return coroutine.yield()           -- lo que reciba el callback sale por aquí
end

local function async(cuerpo)
  return function(...)
    local co = coroutine.create(cuerpo)
    local ok, err = coroutine.resume(co, ...)
    if not ok then
      vim.schedule(function() vim.notify(tostring(err), vim.log.levels.ERROR) end)
    end
  end
end
