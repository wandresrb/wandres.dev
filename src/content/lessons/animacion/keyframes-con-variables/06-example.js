try {
  CSS.registerProperty({
    name: '--desplazamiento',
    syntax: '<length>',
    inherits: false,
    initialValue: '0px',
  });
} catch {
  // ya estaba registrada
}
