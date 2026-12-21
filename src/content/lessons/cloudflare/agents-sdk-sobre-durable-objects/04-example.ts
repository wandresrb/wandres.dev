import { useAgent } from "agents/react";

function Panel({ conversacionId }: { conversacionId: string }) {
  const agente = useAgent<AgenteSoporte, Estado>({
    agent: "agente-soporte",
    name: `conv-${conversacionId}`,
    onStateUpdate: (estado, origen) => console.log(origen, estado.turnos),
  });

  return <p>Turnos: {agente.state?.turnos ?? 0}</p>;
}
