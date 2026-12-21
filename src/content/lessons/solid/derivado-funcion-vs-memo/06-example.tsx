const doble = createMemo(() => n() * 2); // nodo con cache
createEffect(() => console.log(doble())); // depende del memo, no de n directamente
