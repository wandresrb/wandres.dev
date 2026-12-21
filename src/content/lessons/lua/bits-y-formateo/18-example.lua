print(tonumber("42"), math.type(tonumber("42")))         --> 42   integer
print(tonumber("42.0"), math.type(tonumber("42.0")))     --> 42.0 float
print(tonumber("0x2A"))                                  --> 42
print(tonumber("ff", 16))                                --> 255
print(tonumber("hola"))                                  --> nil
print(tonumber("  7  "))                                 --> 7    ignora espacios
