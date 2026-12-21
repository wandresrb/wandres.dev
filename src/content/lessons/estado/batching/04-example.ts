batch(() => {
  setNombre("Ada")
  setApellido("Lovelace")
})
// una sola propagacion al cerrar el lote:
// completo se recalcula UNA vez y vale "Ada Lovelace"
// ningun efecto vio jamas "Ada King"
