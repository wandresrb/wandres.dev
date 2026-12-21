const form = await request.formData();
const nombre = form.get("nombre");        // un campo de texto
const avatar = form.get("avatar");        // un File si se subio uno
if (avatar instanceof File) {
  const bytes = await avatar.arrayBuffer();
  // ...por ejemplo, guardar esos bytes en R2
}
