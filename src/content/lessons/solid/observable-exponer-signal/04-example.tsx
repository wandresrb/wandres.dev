import { createSignal, observable } from "solid-js";
import { from as rxFrom } from "rxjs";
import { debounceTime, map, distinctUntilChanged } from "rxjs/operators";

const [texto, setTexto] = createSignal("");

const busqueda$ = rxFrom(observable(texto)).pipe(
  map((t) => t.trim()),
  distinctUntilChanged(),
  debounceTime(300),
);

busqueda$.subscribe((consulta) => lanzarBusqueda(consulta));
