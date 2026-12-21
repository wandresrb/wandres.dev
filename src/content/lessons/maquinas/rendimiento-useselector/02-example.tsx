// Sin selector: se re-renderiza en CADA transicion, aunque solo pinte el contador
const [state] = useMachine(maquina);
return <span>{state.context.contador}</span>;

// Con selector: solo se re-renderiza si cambia el contador
const contador = useSelector(actorRef, (s) => s.context.contador);
return <span>{contador}</span>;
