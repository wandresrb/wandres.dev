gestor.setURLModifier((url) => {
  if (url.startsWith('textures/')) return `https://cdn.ejemplo.com/${url}`;
  return url;
});
