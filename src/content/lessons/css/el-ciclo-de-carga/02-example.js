document.fonts.ready.then(() => {
  console.log('todas las fuentes usadas estan listas');
});

// estado de una familia concreta
document.fonts.check('1rem "Texto"');       // false hasta que carga
[...document.fonts].map(f => [f.family, f.weight, f.status]);
