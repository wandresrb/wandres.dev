import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'

const config = {
  key: 'raiz',
  version: 1,
  storage,
  whitelist: ['preferencias', 'ui'],   // lista por inclusion, no por exclusion
}

export const store = configureStore({
  reducer: persistReducer(config, reductorRaiz),
  middleware: (d) =>
    d({ serializableCheck: { ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'] } }),
})

export const persistor = persistStore(store)
