// ROBUSTO: el orden lo impone la topologia
const relleno = senal(8);
const rellenoAplicado = memo(() => { elemento.style.padding = `${relleno()}px`; return relleno(); });
efecto(() => { rellenoAplicado(); medida = elemento.offsetHeight; });
