const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const dia = (d: Date) => d.toDateString()   // pasa al cociente
const hora = (d: Date) => d.getHours()      // no pasa: distingue dentro de la clase
