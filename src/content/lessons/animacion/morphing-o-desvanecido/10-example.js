const t = document.startViewTransition(mutacion);

t.ready.then(
  () => {
    document.documentElement.animate(
      { borderRadius: ['12px', '0px'] },
      { duration: 300, fill: 'both', pseudoElement: '::view-transition-group(foto)' }
    );
  },
  () => {}
);
