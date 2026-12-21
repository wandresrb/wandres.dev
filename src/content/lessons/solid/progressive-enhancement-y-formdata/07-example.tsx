const editarNota = action(async (id: string, form: FormData) => {
  "use server";
  await db.notas.actualizar(id, { texto: String(form.get("texto") ?? "") });
}, "editarNota");

// El id va prefijado; el navegador anade el FormData detras al enviar
<form action={editarNota.with(nota.id)} method="post">
  <input name="texto" value={nota.texto} />
  <button type="submit">Guardar</button>
</form>
