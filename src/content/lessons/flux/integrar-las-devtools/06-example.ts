import { devToolsEnhancer } from '@redux-devtools/remote'

export const store = configureStore({
  reducer: raiz,
  devTools: false,
  enhancers: (get) =>
    get().concat(devToolsEnhancer({ realtime: true, hostname: 'localhost', port: 8000 })),
})
