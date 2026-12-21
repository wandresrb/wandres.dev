invoke: { id: 'medio', src: 'medioReal', input: ({ context }) => ({ el: context.el }) },
states: {
  reproduciendo: { entry: sendTo('medio', { type: 'play' }) },
  pausado: { entry: sendTo('medio', { type: 'pause' }) },
}
