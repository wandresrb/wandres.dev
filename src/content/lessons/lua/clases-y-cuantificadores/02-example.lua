print(("Ada Lovelace 1815"):match("%a+"))        --> Ada
print(("Ada Lovelace 1815"):match("%d+"))        --> 1815
print(("cadena_con_guion"):match("%w+"))         --> cadena
print(("cadena_con_guion"):match("[%w_]+"))      --> cadena_con_guion
print(("año"):match("%a+"))                      --> a   (la enne no es letra)
