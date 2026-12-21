// 2. Soltar explicitamente cuando no se puede reestructurar.
let enorme = new Array(1_000_000).fill('dato');
const total = enorme.length;
enorme = null;                  // el contexto sigue, el array se va
