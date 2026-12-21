const crearPerfil = action(async (form: FormData) => {
  "use server";
  const nombre = String(form.get("nombre") ?? "").trim();
  const intereses = form.getAll("intereses").map(String); // varios name iguales
  const avatar = form.get("avatar");                       // File o null
  const edad = Number(form.get("edad"));                   // todo llega como texto

  if (!nombre) return { error: "El nombre es obligatorio" };
  await db.perfiles.crear({ nombre, intereses });
}, "crearPerfil");
