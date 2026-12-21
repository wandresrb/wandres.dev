local t = {}
print(getmetatable(t))          --> nil, una tabla nace sin metatabla

print(getmetatable("hola"))     --> table: 0x...
print(getmetatable("").__index == string)  --> true
