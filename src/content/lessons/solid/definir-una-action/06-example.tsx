function NuevaNota() {
  return (
    <form action={crearNota} method="post">
      <input name="texto" placeholder="Escribe una nota" />
      <button type="submit">Crear</button>
    </form>
  );
}
