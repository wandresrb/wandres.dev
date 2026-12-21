function precargarModulo(url) {
  if (document.querySelector(`link[rel="modulepreload"][href="${url}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'modulepreload';
  l.href = url;
  document.head.append(l);
}
