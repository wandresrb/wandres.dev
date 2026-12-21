print(#{1, 2, nil, 4})        --> 4   el constructor preasigna un vector de 4
                              --      y la ultima posicion no esta vacia

local t = {}
t[1], t[2], t[4] = 1, 2, 4
print(#t)                     --> 2   construida asi, la 4 vive en la dispersion

local u = {1, 2, 3, 4}
u[4] = nil
print(#u)                     --> 3   el vector sigue siendo de 4, con el
                              --      ultimo hueco vacio: busqueda binaria

local v = {1, 2, 3, 4}
v[3] = nil
print(#v)                     --> 4   el ultimo hueco esta lleno: camino dos
