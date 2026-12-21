local function fact (n)              -- azucar de: local fact; fact = function (n)
  if n <= 1 then return 1 end
  return n * fact(n - 1)             -- 'fact' es visible aqui dentro
end

local fib = function (n)             -- NO es lo mismo
  if n < 2 then return n end
  return fib(n - 1) + fib(n - 2)     -- ERROR: 'fib' es un nombre libre aqui
end
