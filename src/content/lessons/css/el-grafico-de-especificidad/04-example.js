const informe = deEstilo.map((r, i) => ({
  orden: i,
  selector: r.selectorText,
  ids: (r.selectorText.match(/#[\w-]+/g) || []).length,
  clases: (r.selectorText.match(/\.[\w-]+/g) || []).length,
  importantes: [...r.style].filter(
    (p) => r.style.getPropertyPriority(p) === 'important'
  ).length,
}));

console.table(
  informe.filter((x) => x.ids > 0 || x.importantes > 0 || x.clases > 2)
);

console.log({
  total: informe.length,
  conId: informe.filter((x) => x.ids > 0).length,
  conImportante: informe.filter((x) => x.importantes > 0).length,
});
