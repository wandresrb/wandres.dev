typedef struct { int id; const double *entrada; size_t n; double parcial; } Tarea;

Tarea tareas[N];                       /* vive en main, que hace el join */
for (int i = 0; i < N; i++) {
    tareas[i] = (Tarea){ .id = i, .entrada = datos, .n = n };
    thrd_create(&h[i], trabajador, &tareas[i]);
}
for (int i = 0; i < N; i++)
    thrd_join(h[i], nullptr);          /* aqui, y solo aqui, parcial es legible */
