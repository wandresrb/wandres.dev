-- las tareas cotidianas siguen siendo de una linea
print(("  hola  "):gsub("^%s*(.-)%s*$", "%1"))     --> hola
print(("a,b,,c"):gsub("[^,]*", "[%0]"))            --> marca cada campo
print(("clave: valor"):match("^(%w+):%s*(.*)$"))   --> clave   valor
