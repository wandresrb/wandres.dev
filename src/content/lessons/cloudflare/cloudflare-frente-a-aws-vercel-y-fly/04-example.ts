// El dominio no sabe donde vive: recibe datos y devuelve decisiones.
export function puedeReservar(stock: number, pedido: number, plan: Plan): Decision {
  if (pedido > stock) return { ok: false, motivo: "sin stock" };
  if (plan === "free" && pedido > 3) return { ok: false, motivo: "limite del plan" };
  return { ok: true, restante: stock - pedido };
}
// La capa fina que lo alimenta es la unica que conoce los bindings, y es la unica que migra.
