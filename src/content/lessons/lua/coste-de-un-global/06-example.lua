local N = 20e6

local function medir (etiqueta, f)
  collectgarbage()                 -- estado de memoria comparable
  local t0 = os.clock()
  local acc = f(N)
  local dt = os.clock() - t0
  print(string.format("%-12s %.3f s  (acc=%.0f)", etiqueta, dt, acc))
end

local sqrt = math.sqrt             -- la cache

medir("global", function (n)
  local acc = 0
  for i = 1, n do acc = acc + math.sqrt(i) end
  return acc
end)

medir("local", function (n)
  local acc = 0
  for i = 1, n do acc = acc + sqrt(i) end
  return acc
end)
