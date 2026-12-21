// FRAGIL: depende del orden de la cola
efecto(() => { medida = elemento.offsetHeight; });
efecto(() => { elemento.style.padding = `${relleno()}px`; });
