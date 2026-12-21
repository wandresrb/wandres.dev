const t = document.startViewTransition({
  update: mutar,
  types: ['navegacion'],
});

t.ready.then(
  () => {
    if (document.querySelector('.hero')) t.types.add('con-hero');
  },
  () => {}
);
