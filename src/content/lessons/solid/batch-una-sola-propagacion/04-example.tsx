createEffect(() => {
  // ya estamos dentro de un ciclo: estas dos escrituras se auto-agrupan
  setNombre("Grace");
  setApellido("Hopper");
  // los efectos dependientes corren una vez al cerrar este ciclo
});
