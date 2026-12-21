local expr = "resultado = calcula(a, suma(b, c), d) + 1"
print(expr:match("%b()"))                --> (a, suma(b, c), d)

print(("cuerpo {a {b} c} fin"):match("%b{}"))   --> {a {b} c}
