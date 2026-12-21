local function f () return x end       -- 'x' es libre

print(debug.getupvalue(f, 1))          --> _ENV    table: 0x...
print(_ENV == _G)                      --> true en el interprete estandar
print(rawequal(_ENV, debug.getupvalue(f, 1)))  -- compáralo tu mismo
