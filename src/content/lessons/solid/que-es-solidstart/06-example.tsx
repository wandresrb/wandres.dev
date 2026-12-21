// una funcion de servidor: SolidStart genera el transporte por ti
async function listarUsuarios() {
  "use server";
  // esto solo corre en el servidor: aqui si puedes tocar la base de datos
  return db.usuarios.findMany();
}
