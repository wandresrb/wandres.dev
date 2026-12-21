local function contador(inicial)
  local n = inicial or 0
  return {
    incrementar = function(paso) n = n + (paso or 1) ; return n end,
    leer        = function() return n end,
    reiniciar   = function() n = inicial or 0 end,
  }
end
