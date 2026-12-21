local function contador()
  local n = 0
  return function() n = n + 1; return n end
end

local a, b = contador(), contador()
a(); a()
print(a(), b())                     --> 3   1, independientes

debug.upvaluejoin(b, 1, a, 1)       -- b pasa a usar la celda de a
print(b(), a())                     --> 4   5, ahora comparten
