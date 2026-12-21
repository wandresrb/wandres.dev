private registrar(paso: number, herramienta: string, argumentos: unknown, ms: number) {
  this.sql`INSERT INTO trazas (paso, herramienta, argumentos, ms, ts)
           VALUES (${paso}, ${herramienta}, ${JSON.stringify(argumentos)}, ${ms}, ${Date.now()})`;
}
