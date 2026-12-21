async function abrirDetalle(miniatura, url) {
  const html = await fetch(url).then((r) => r.text());   // antes: red

  miniatura.style.viewTransitionName = 'foto';           // antes: nombre del origen

  const t = document.startViewTransition(() => {
    document.querySelector('main').innerHTML = html;
    document.querySelector('.detalle img').style.viewTransitionName = 'foto';
  });

  await t.finished;
  miniatura.style.viewTransitionName = '';               // despues: limpiar
}
