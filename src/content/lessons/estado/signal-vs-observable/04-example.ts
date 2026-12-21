const tema = signal<'claro' | 'oscuro'>('claro');
effect(() => { document.body.dataset.tema = tema(); }); // reacciona a cada cambio
