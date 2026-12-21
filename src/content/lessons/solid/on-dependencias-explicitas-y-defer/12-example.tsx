// BUG sutil: el cuerpo usa `orden`, pero solo `filtro` está en las deps
createEffect(
  on(filtro, () => {
    render(items(), filtro(), orden()); // cambiar `orden` NO redibuja
  })
);
