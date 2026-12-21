print(math.huge)                     --> inf
print(1/0 == math.huge)              --> true
print(-math.huge < math.mininteger)  --> true

local nan = 0/0
print(nan == nan)                    --> false
print(nan ~= nan)                    --> true      el unico test fiable
print(nan < 1, nan >= 1)             --> false  false
