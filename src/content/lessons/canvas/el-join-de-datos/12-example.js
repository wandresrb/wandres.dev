.data(datos, d => d.id)          // bien
.data(datos, (d, i) => i)        // es lo mismo que no poner nada
.data(datos, d => d.nombre)      // bien si los nombres son unicos y estables
.data(datos, d => JSON.stringify(d))  // mal: cambia cuando cambia el valor
