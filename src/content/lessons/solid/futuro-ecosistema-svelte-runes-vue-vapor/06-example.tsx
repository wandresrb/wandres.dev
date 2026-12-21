// SolidStart: una action revalida los datos leidos por createAsync
const crearNota = action(async (texto: string) => {
  "use server";
  await db.notas.insert({ texto });
});
