local otro = { print = print, saludo = "buenas" }
debug.setupvalue(f, 1, otro)
f()                             --> buenas
