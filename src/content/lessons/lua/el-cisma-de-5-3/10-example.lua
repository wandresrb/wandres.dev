local n = 10 / 5                       -- flotante, aunque valga dos
print("hay " .. n .. " elementos")     --> hay 2.0 elementos
print(string.format("%d", n))          --> 2          aqui si se acepta
print(("x"):rep(n))                    --> xx         indice convertible

local m = 10 / 4                       -- 2.5
-- print(("x"):rep(m))                 --> error: number has no integer representation
