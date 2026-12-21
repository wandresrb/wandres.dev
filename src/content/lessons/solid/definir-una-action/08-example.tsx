const borrarNota = action(async (id: string, _form: FormData) => {
  "use server";
  await db.notas.borrar(id);
}, "borrarNota");

// En una fila: el id va prefijado, el FormData lo pone el navegador al enviar
<form action={borrarNota.with(nota.id)} method="post">
  <button type="submit">Borrar</button>
</form>
