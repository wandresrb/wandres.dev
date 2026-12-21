// [A B C D E] -> [A C B D E]
// solo una fila se mueve; A D E permanecen intactas, sin re-ejecutar nada
<For each={items()}>{(it) => <Fila dato={it} />}</For>
