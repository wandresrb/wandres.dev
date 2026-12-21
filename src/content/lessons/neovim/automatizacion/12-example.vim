:g/^import/m0          " todos los imports al principio, en orden inverso
:g/^import/m$          " al final, CONSERVANDO el orden entre ellos
:g/TODO/t$             " COPIA cada TODO al final, dejando el original
:g/^$/,/./-1j          " junta bloques separados por líneas vacías
