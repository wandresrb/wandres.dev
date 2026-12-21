# Ver el grafo sin ejecutarlo: imprime las tareas en orden topologico
./gradlew :app:assembleDebug --dry-run

# Que tareas ofrece un subproyecto y de donde salen
./gradlew :app:tasks --all
