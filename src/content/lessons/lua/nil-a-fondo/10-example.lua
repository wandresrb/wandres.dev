local t = {}
t[nil] = 1        -- error de ejecucion: table index is nil
print(t[nil])     --> nil, leer si esta permitido y siempre da nil
