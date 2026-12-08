import {
  createMemo as crearMemo,
  createSignal as crearSenal,
  flush,
  getOwner,
} from "solid-js";

let pendiente = false;

const imperativo = () => getOwner() === null;

const marcar = () => {
  if (!imperativo() || pendiente) return;
  pendiente = true;
  queueMicrotask(() => {
    pendiente = false;
  });
};

const alDia = () => {
  if (!pendiente || !imperativo()) return;
  pendiente = false;
  flush();
};

type Leer = () => unknown;
type Escribir = (...valor: unknown[]) => unknown;

export const createSignal = ((...args: unknown[]) => {
  const crear = crearSenal as unknown as (...a: unknown[]) => [Leer, Escribir];
  if (typeof args[0] === "function") {
    const [leer, escribir] = crear(...args);
    const leerAlDia = () => {
      alDia();
      return leer();
    };
    return [
      leerAlDia,
      (...valor: unknown[]) => {
        const r = escribir(...valor);
        marcar();
        return r;
      },
    ];
  }
  const [leer, escribir] = crear(...args);
  let ultimo = args[0];
  return [
    () => (imperativo() ? ultimo : leer()),
    (...valor: unknown[]) => {
      const v = valor[0];
      ultimo =
        typeof v === "function" ? (v as (p: unknown) => unknown)(ultimo) : v;
      const siguiente = ultimo;
      const r = escribir(() => siguiente);
      marcar();
      return r;
    },
  ];
}) as typeof crearSenal;

export const createMemo = ((...args: unknown[]) => {
  const leer = (crearMemo as unknown as (...a: unknown[]) => Leer)(...args);
  return () => {
    alDia();
    return leer();
  };
}) as typeof crearMemo;
