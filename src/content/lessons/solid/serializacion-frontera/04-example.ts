"use server";

export async function panel() {
  return {
    generado: new Date(),                 // Date cruza intacta
    vistas: new Map([["home", 42]]),      // Map cruza como Map
    // la lista tarda: viaja como Promise y se resuelve por streaming en el cliente
    populares: cargarPopulares(),         // Promise<string[]>
  };
}
