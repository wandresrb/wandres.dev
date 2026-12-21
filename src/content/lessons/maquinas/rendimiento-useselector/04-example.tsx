import { useSelector } from "@xstate/react";

// contadorActor viene por props o de un contexto; NO usamos useMachine aqui
export function Contador({ actorRef }: { actorRef: ActorRefFrom<typeof maquina> }) {
  const contador = useSelector(actorRef, (snapshot) => snapshot.context.contador);
  // Este componente solo re-renderiza cuando cambia contador,
  // no cuando cambian otras partes del context o el estado finito.
  return <span>{contador}</span>;
}
