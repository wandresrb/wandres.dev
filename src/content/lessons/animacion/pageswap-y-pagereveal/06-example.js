window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;

  const desde = navigation.activation.from?.url;
  const tipo  = navigation.activation.navigationType;
});
