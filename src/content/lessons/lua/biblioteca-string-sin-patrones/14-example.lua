local function trozo(s, i, n)
  assert(i >= 1 and i <= #s, "indice fuera de rango")
  return s:sub(i, i + n - 1)
end
