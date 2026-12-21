// PELIGRO: modulo isomorfo con un secreto en el nivel superior
const CLAVE = process.env.STRIPE_SECRET;   // si este archivo lo importa el cliente,
export function formatear(precio: number) { // la CLAVE acaba en el bundle del navegador
  return `${precio} EUR`;
}
