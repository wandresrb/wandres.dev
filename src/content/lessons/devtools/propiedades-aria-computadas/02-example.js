// Elementos con rol interactivo declarado que no son alcanzables con teclado
const rolesInteractivos = ['button', 'link', 'checkbox', 'radio', 'tab', 'menuitem', 'switch', 'option'];
console.table(
  $$('[role]')
    .filter(el => rolesInteractivos.includes(el.getAttribute('role')))
    .filter(el => !el.hasAttribute('tabindex') && !el.matches('a[href], button, input, select, textarea'))
    .map(el => ({ rol: el.getAttribute('role'), html: el.outerHTML.slice(0, 70) }))
);
