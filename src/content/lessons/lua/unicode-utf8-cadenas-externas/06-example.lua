local compuesta = "caf\u{e9}"                -- e acentuada en un punto
local descompuesta = "cafe\u{301}"           -- e mas acento combinante

print(#compuesta, #descompuesta)             --> 5   6
print(utf8.len(compuesta), utf8.len(descompuesta))  --> 4   5
print(compuesta == descompuesta)             --> false
