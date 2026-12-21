app.use((req, res, next) => {
  const locals = { usuario: req.session?.usuario };
  ssrHandler(req, res, next, locals); // los locals llegan a Astro.locals
});
