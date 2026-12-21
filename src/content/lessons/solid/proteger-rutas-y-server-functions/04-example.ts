// src/lib/guardias.ts (continuacion)
export const requireUser = query(async () => {
  "use server";
  const user = await getUser();
  if (!user) throw redirect("/login");   // corta y redirige
  return user;                           // de aqui en adelante, no-nulo
}, "require-user");
