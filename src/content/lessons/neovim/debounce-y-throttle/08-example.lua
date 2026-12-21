local function throttle(ms, fn)
  local en_espera = false
  local timer = uv.new_timer()
  local envuelto = function(...)
    if en_espera then return end
    en_espera = true
    fn(...)
    timer:start(ms, 0, function()
      en_espera = false
    end)
  end
  return envuelto, timer
end
