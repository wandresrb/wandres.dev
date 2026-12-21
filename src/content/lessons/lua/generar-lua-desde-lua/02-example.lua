print(string.format("%q", 'dice "hola"\ny salta'))
--> "dice \"hola\"\
--> y salta"

print(string.format("%q", 0.1))     --> 0x1.999999999999ap-4
print(string.format("%q", 1/0))     --> 1e9999
print(string.format("%q", 0/0))     --> (0/0)
