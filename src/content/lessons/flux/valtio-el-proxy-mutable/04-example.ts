subscribe(tienda, () => {
  console.log('un solo aviso para las tres mutaciones')
})

tienda.usuario.nombre = 'Grace'
tienda.usuario.direccion.ciudad = 'Nueva York'
tienda.lineas.length = 0
