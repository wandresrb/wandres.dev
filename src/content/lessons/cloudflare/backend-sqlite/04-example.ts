export class Sala {
  constructor(private state: DurableObjectState, private env: Env) {
    // crea el esquema una sola vez, al construir el objeto
    this.state.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS mensajes (
        id INTEGER PRIMARY KEY,
        autor TEXT NOT NULL,
        texto TEXT NOT NULL,
        creado INTEGER NOT NULL
      )
    `);
  }

  async publicar(autor: string, texto: string): Promise<void> {
    // parametros por posicion: nunca concatenes valores en el SQL
    this.state.storage.sql.exec(
      "INSERT INTO mensajes (autor, texto, creado) VALUES (?, ?, ?)",
      autor,
      texto,
      Date.now(),
    );
  }

  async ultimos(n: number): Promise<Mensaje[]> {
    return this.state.storage.sql
      .exec<Mensaje>("SELECT * FROM mensajes ORDER BY creado DESC LIMIT ?", n)
      .toArray();
  }
}
