// compartir es leer la URL actual: el estado ya esta serializado ahi
async function compartirVista() {
  const url = location.href;                   // la vista entera, sin serializar nada extra
  if (navigator.share) await navigator.share({ url });
  else await navigator.clipboard.writeText(url);
}
