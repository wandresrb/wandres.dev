type Accion = { tipo: 'siguiente' } | { tipo: 'atras' } | { tipo: 'reset' };

function pasos(estado: number, accion: Accion): number {
  switch (accion.tipo) {
    case 'siguiente': return Math.min(estado + 1, 3);
    case 'atras':     return Math.max(estado - 1, 0);
    case 'reset':     return 0;
  }
}
// el estado sigue siendo local; solo cambia como se muta: por acciones
const [paso, dispatch] = useReducer(pasos, 0);
