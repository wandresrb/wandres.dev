local function factorial(n)
  local r = 1
  for i = 2, n do r = r * i end
  return r
end

print(factorial(20))     --> 2432902008176640000     correcto
print(factorial(21))     --> -4249290049419214848    envuelto y negativo
print(factorial(25))     --> 7034535277573963776     envuelto y positivo, peor aun
