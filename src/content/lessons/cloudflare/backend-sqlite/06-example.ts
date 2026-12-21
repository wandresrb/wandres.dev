async resumenPorAutor(): Promise<Resumen[]> {
  return this.state.storage.sql
    .exec<Resumen>(
      "SELECT autor, COUNT(*) AS total FROM mensajes GROUP BY autor ORDER BY total DESC",
    )
    .toArray();
}
