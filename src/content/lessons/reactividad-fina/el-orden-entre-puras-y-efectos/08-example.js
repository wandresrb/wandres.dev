const aplicado = senal(0);
efecto(() => { elemento.style.padding = `${relleno()}px`; aplicado.set(n => n + 1); });
efecto(() => { aplicado(); medida = elemento.offsetHeight; });
