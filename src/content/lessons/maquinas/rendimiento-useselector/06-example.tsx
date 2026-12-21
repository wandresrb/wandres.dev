import { useSelector } from "@xstate/react";

const comparaShallow = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

const nombres = useSelector(
  actorRef,
  (snapshot) => snapshot.context.usuarios.map((u) => u.nombre),
  comparaShallow,
);
