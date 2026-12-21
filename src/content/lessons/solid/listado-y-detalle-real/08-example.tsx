import { action, json, useSubmission } from "@solidjs/router";
import { getResenas } from "~/lib/productos";

export const publicarResena = action(async (form: FormData) => {
  "use server";
  const id = form.get("productoId") as string;
  await db.resena.create({ data: leer(form) });
  return json({ ok: true }, { revalidate: getResenas.keyFor(id) }); // solo estas resenas
}, "publicarResena");

function FormResena(props: { productoId: string }) {
  const envio = useSubmission(publicarResena);
  return (
    <form action={publicarResena} method="post">
      <input type="hidden" name="productoId" value={props.productoId} />
      <textarea name="texto" />
      <button disabled={envio.pending}>
        {envio.pending ? "publicando..." : "publicar"}
      </button>
    </form>
  );
}
