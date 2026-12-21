local function siguiente(n, i)   -- estado: el limite; control: el ultimo entero
  i = i + 1
  if i <= n then return i end
end

local function hasta(n)
  return siguiente, n, 0         -- ni un solo objeto nuevo por bucle
end

for i in hasta(4) do print(i) end
