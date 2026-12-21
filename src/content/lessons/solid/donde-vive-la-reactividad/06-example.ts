// corre durante el render, util para escribir el DOM
createRenderEffect(() => (el.className = clase()));

// corre despues del montaje, util para efectos hacia el exterior
createEffect(() => analitica.enviar(pagina()));
