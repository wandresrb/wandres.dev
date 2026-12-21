import { createSignal, observable } from "solid-js";

const [cuenta, setCuenta] = createSignal(0);
const cuenta$ = observable(cuenta);

const sub = cuenta$.subscribe((v) => console.log("emite:", v)); // emite: 0 ya
setCuenta(1); // emite: 1
setCuenta(2); // emite: 2
sub.unsubscribe();
