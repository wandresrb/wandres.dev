// La vista envía el dato como parte del evento
<input
  value={state.context.texto}
  onChange={(e) => send({ type: "ESCRIBIR", valor: e.target.value })}
/>
