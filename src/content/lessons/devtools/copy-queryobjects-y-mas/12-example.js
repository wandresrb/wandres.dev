// Cuantos nodos desconectados del documento siguen vivos
queryObjects(HTMLElement) && console.log(
  'nodos vivos desconectados:',
  queryObjects(HTMLElement) === undefined ? 'usa el array del resultado anterior' : ''
);
