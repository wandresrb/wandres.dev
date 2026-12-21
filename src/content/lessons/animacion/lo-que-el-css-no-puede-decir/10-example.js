const lista = document.querySelector('ul');
const items = [...lista.children];

document.querySelector('#ordenar').addEventListener('click', () => {
  const rects = new Map(items.map((el) => [el, el.getBoundingClientRect()]));

  items
    .sort((a, b) => a.textContent.localeCompare(b.textContent))
    .forEach((el) => lista.appendChild(el));

  for (const el of items) {
    const antes = rects.get(el);
    const ahora = el.getBoundingClientRect();
    const dx = antes.left - ahora.left;
    const dy = antes.top - ahora.top;
    if (dx || dy) {
      el.animate(
        { transform: [`translate(${dx}px, ${dy}px)`, 'none'] },
        { duration: 380, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
    }
  }
});
