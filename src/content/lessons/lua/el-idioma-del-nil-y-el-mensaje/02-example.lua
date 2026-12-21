local f, err, codigo = io.open("/no/existe", "r")
print(f, err, codigo)   --> nil    /no/existe: No such file or directory    2

local ok, err2 = pcall(string.rep, "a", "no soy un numero")
print(ok, err2)         --> false   bad argument #2 to 'rep' (number expected, got string)
