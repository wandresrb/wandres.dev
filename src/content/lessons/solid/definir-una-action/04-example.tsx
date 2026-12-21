import { useAction } from "@solidjs/router";

function Editor() {
  const crear = useAction(crearNota);

  async function guardar() {
    const form = new FormData();
    form.set("texto", "Mi primera nota");
    await crear(form);            // dispara la mutacion y espera la respuesta
  }

  return <button onClick={guardar}>Guardar</button>;
}
