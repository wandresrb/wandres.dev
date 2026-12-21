// Lo que escribes: TypeScript con tipos
interface Usuario {
  id: number;
  nombre: string;
}

function saludar(u: Usuario): string {
  return `Hola ${u.nombre}`;
}
