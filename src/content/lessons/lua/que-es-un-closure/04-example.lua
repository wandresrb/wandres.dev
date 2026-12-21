local function observador()
  local n = 0
  local ver = function() return n end
  n = 99                  -- se asigna DESPUES de crear el closure
  return ver
end

print(observador())       --> 99, no 0
