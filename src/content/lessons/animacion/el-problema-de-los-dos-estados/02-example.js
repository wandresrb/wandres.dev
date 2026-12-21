function borrarTarea(id) {
  document.startViewTransition(() => {
    document.getElementById(id).remove();
  });
}
