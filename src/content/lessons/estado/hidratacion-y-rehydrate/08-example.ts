const store = crearStore({ ...PORDEFECTO, hidratado: false })

get('estado').then((guardado) => {                 // IndexedDB, asincrono
  store.setState({ ...PORDEFECTO, ...guardado, hidratado: true })
})

// En la vista: no pintes nada real hasta que la compuerta se abra.
// if (!estado.hidratado) return <Esqueleto />
