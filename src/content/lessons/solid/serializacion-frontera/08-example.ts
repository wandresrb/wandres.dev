class Usuario {
  constructor(public nombre: string, private saldo: number) {}
  puedePagar(x: number) { return this.saldo >= x; }
}

export async function cargar(): Promise<Usuario> {
  "use server";
  return new Usuario("Ana", 100);     // cruza como { nombre }: sin saldo privado ni metodo
}
// en el cliente: usuario.puedePagar es undefined; invocarlo lanza en runtime
