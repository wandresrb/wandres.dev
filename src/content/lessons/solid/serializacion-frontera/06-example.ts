export async function subir(form: FormData) {
  "use server";
  const adjunto = form.get("adjunto");       // File, gracias al plugin de plataforma
  const titulo = String(form.get("titulo"));
  return guardarArchivo(titulo, adjunto as File);
}
