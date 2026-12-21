maestra.getChildren(true, true, true).forEach((h) => {
  const tipo = h.getChildren ? 'timeline' : 'tween';
  console.log(tipo, h.startTime().toFixed(2), h.duration().toFixed(2), h.vars.id ?? '');
});
