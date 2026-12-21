import { useSubmissions } from "@solidjs/router";

const enviando = useSubmissions(addTodo);
// enviando.pending -> hay alguno en vuelo
// [...enviando] -> lista de envios, cada uno con input, pending, result, error
