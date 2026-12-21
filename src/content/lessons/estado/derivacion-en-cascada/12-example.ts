// Un efecto es una hoja ansiosa del grafo: reacciona, no deriva
createEffect(() => { document.title = `${visibles().length} elementos`; });
