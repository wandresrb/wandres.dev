const nombre = signal("Ada")
const apellido = signal("King")
const completo = computed(() => `${nombre()} ${apellido()}`)

// actualizamos a Ada Lovelace en dos pasos
setNombre("Ada")         // completo se recalcula a "Ada King": intermedio no deseado
setApellido("Lovelace")  // completo se recalcula a "Ada Lovelace": final
