// Botones sin texto accesible, por contenido o por atributo
console.table(
  $x('//button[not(normalize-space(text()))][not(@aria-label)][not(@aria-labelledby)]')
    .map(b => ({ html: b.outerHTML.slice(0, 80) }))
);
