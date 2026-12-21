const [items, setItems] = createSignal<string[]>([]);

// ROTO: muta el mismo array, la referencia no cambia, nadie reacciona
const anadirMal = (x: string) => {
  const a = items();
  a.push(x);        // el array es el mismo objeto
  setItems(a);      // setter con la MISMA referencia: sin cambio
};

// CORRECTO: entrega un array nuevo
const anadirBien = (x: string) => setItems((a) => [...a, x]);
