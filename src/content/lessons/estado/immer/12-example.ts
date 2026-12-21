import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type Todo = { id: string; done: boolean };

const slice = createSlice({
  name: "todos",
  initialState: [] as Todo[],
  reducers: {
    add(state, action: PayloadAction<Todo>) {
      state.push(action.payload);   // "mutacion" segura: Immer la envuelve
    },
    toggle(state, action: PayloadAction<string>) {
      const t = state.find((x) => x.id === action.payload);
      if (t) t.done = !t.done;
    },
  },
});
