print(#"añadir")                  --> 7 bytes, no 6 caracteres
print("linea " .. 42)             --> coercion de numero a cadena
print(1 == "1")                   --> false: la igualdad NO coerciona
print("10" + 5)                   --> 15: la aritmetica SI coerciona
