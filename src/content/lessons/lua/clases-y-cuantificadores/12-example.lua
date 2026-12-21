local function es_hexadecimal(s) return s:match("^%x+$") ~= nil end
print(es_hexadecimal("1f4B"), es_hexadecimal("1g4"))   --> true   false
print(("precio$"):match("precio$"))                    --> nil, el dolar ancla
print(("precio$"):match("precio%$"))                   --> precio$
