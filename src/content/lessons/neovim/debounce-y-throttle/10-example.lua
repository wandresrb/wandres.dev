local function throttle_final(ms, fn)
  local en_espera, pendiente = false, nil
  local timer = uv.new_timer()
  local function disparar(...)
    fn(...)
    en_espera = true
    timer:start(ms, 0, function()
      en_espera = false
      if pendiente then
        local args = pendiente
        pendiente = nil
        vim.schedule(function() disparar(unpack(args)) end)
      end
    end)
  end
  return function(...)
    if en_espera then pendiente = { ... } else disparar(...) end
  end, timer
end
