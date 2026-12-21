export const store = configureStore({
  reducer: raiz,
  devTools: import.meta.env.DEV && {
    name: 'panel-admin',
    maxAge: 50,
    actionsDenylist: ['raton/mover', 'lienzo/frame'],
    trace: true,
  },
})
