async function irADetalle(url) {
  const html = await fetch(url).then((r) => r.text());

  document.startViewTransition(async () => {
    document.querySelector('main').innerHTML = html;
    await document.fonts.ready;
  });
}
