local partes = { "uno", "dos", "tres" }
print(table.concat(partes, ", "))        --> uno, dos, tres
print(table.concat(partes, " | ", 2, 3)) --> dos | tres
