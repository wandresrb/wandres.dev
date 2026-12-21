const envio = useSubmission(addTodo);
<button disabled={envio.pending}>Guardar</button> // se bloquea mientras viaja
