function listaDeTareas(tareas, filtro) {
  const ul = document.createElement('ul');
  const contador = document.createElement('p');

  // Un efecto por cada punto variable del DOM
  efecto(() => { contador.textContent = `${tareas().length} tareas`; });

  efecto(() => {
    const visibles = tareas().filter(t => filtro() === 'todas' || !t.hecha);
    ul.replaceChildren(...visibles.map(fila));
  });

  return [contador, ul];
}

function fila(tarea) {
  const li = document.createElement('li');
  li.textContent = tarea.texto;
  efecto(() => { li.className = tarea.hecha() ? 'hecha' : ''; });
  return li;
}
