document.addEventListener('click', (e) => {
  const fachada = e.target.closest('.fachada-video');
  if (!fachada) return;
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${fachada.dataset.id}?autoplay=1`;
  iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.title = fachada.getAttribute('aria-label');
  iframe.width = 1280; iframe.height = 720;
  iframe.style.cssText = 'inline-size:100%;block-size:100%;border:0';
  fachada.replaceWith(iframe);
});
