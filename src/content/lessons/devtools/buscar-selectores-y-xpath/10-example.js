// Todos los enlaces que abren en otra pestaña sin la protección de rel
console.table(
  $$('a[target="_blank"]')
    .filter(a => !/noopener/.test(a.rel))
    .map(a => ({ texto: a.textContent.trim().slice(0, 40), href: a.href, rel: a.rel }))
);
