// recorrer una matriz por filas vs por columnas: MISMO trabajo, ORDEN distinto
for (int i = 0; i < N; i++)
    for (int j = 0; j < N; j++)
        suma += m[i][j];        // por filas: memoria contigua → caché feliz

for (int j = 0; j < N; j++)
    for (int i = 0; i < N; i++)
        suma += m[i][j];        // por columnas: saltos → fallo de caché por acceso
