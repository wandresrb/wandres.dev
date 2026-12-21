import { configureStore } from "@reduxjs/toolkit";
import { logger } from "./logger";
import { rootReducer } from "./reducers";

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(logger), // logger corre despues de los de serie
});
