import type { Middleware } from "@reduxjs/toolkit";

// Traduce una accion de alto nivel en dos acciones planas que el reducer ya conoce.
export const expandirAtajo: Middleware = () => (next) => (action) => {
  const a = action as { type: string };
  if (a.type === "carrito/vaciarYCerrar") {
    next({ type: "carrito/vaciar" }); // primero una
    return next({ type: "ui/cerrarPanel" }); // luego otra, devolviendo su resultado
  }
  return next(a); // cualquier otra accion, sin tocar
};
