// Un clasico: una dependencia CommonJS que interopera distinto en cada fase
import pkg from 'una-lib-cjs'
// en dev, esbuild la precompila y el default llega tal cual;
// en build, Rollup la empaqueta y el default puede venir envuelto.
// El mismo import, dos formas, y un bug que solo aparece en una de las fases.
const cliente = pkg.createClient ?? pkg.default.createClient
