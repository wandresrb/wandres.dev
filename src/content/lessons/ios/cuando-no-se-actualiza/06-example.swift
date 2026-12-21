// La mutacion muere en la copia local
var tarea = modelo.tareas[indice]
tarea.hecha = true                      // toca la copia
// falta: modelo.tareas[indice] = tarea
