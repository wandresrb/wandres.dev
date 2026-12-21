const a = senal(1);
const b = { fn: null };                     // aun no tenemos memos
// con solo efectos, dos efectos que leen a y se combinan producen
// estados intermedios visibles en cuanto haya dos caminos
