local s = "año"                -- 4 bytes en UTF-8
print(#s)                      --> 4
print(utf8.len(s))             --> 3
print(s:sub(1, 2))             --> "a" mas medio caracter: bytes rotos
print(s:upper())               --> "AÑO" no: la enne acentuada sale intacta
