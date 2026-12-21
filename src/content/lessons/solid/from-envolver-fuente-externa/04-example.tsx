import { from } from "solid-js";
import { writable } from "svelte/store";

const contador = writable(0);
const valor = from(contador); // el contrato subscribe basta, venga de donde venga
