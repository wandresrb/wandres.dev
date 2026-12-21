local function acumular (t)
  local total = 0
  for _, v in ipairs(t) do
    totla = totla + v          -- error: lee nil, suma, revienta o no
  end
  return total
end
