print(tonumber("42"))        --> 42        (entero)
print(tonumber("42.0"))      --> 42.0      (flotante: el punto lo decide)
print(tonumber("  42  "))    --> 42        (espacios permitidos)
print(tonumber("42abc"))     --> nil       (sobra texto)
print(tonumber(""))          --> nil
