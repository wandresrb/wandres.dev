async function exportar() {
  const todo = await volcarTodoElEstado(); // formato estable y documentado
  const blob = new Blob([JSON.stringify(todo, null, 2)], {
    type: "application/json",
  });
  descargar(blob, `respaldo-${new Date().toISOString().slice(0, 10)}.json`);
}
