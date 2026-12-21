const filtro = { texto: 'x', aplicar() { … } };
filtro.padre = filtro;                  // una referencia a sí mismo

await invoke('buscar', { filtro });     // ✗ ni siquiera sale de la webview
