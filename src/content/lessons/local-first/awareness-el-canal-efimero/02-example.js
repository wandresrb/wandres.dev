import * as awarenessProtocol from "@y/protocols/awareness";

const awareness = new awarenessProtocol.Awareness(doc);

awareness.setLocalStateField("user", { name: "Ada", color: "#f0a" });
awareness.setLocalStateField("cursor", { ancla: null, cabeza: null });

awareness.getLocalState(); // el estado local completo o null
awareness.setLocalState(null); // marcarse como desconectado

awareness.getStates(); // Map de clientID a estado, incluye el propio
awareness.clientID;    // espeja el clientID del documento

awareness.on("change", ({ added, updated, removed }, origin) => {
  repintarCursoresRemotos(awareness.getStates());
});
