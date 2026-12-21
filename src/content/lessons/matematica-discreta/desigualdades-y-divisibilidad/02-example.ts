// Explorar no demuestra, pero dice donde poner la base.
const fallos = [...Array(20).keys()].filter(n => !(2 ** n > n ** 2))
// [2, 3, 4]
