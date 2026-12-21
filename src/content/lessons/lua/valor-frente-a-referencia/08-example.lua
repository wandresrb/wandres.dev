print({} == {})                 --> false
print({1,2} == {1,2})           --> false

local t = {}
print(t == t)                   --> true, misma referencia
