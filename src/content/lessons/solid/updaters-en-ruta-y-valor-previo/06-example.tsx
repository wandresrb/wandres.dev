batch(() => {
  setEstado("contador", (c) => c + 1);
  setEstado("contador", (c) => c + 1); // parte del +1 anterior: termina en +2
});
// Con estado.contador + 1 repetido, ambas verian el mismo valor: solo subiria +1
