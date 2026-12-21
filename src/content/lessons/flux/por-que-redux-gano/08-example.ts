import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
name: "contador",
initialState: { valor: 0 },
reducers: {
    // parece mutacion, pero Immer la vuelve inmutable por debajo
    incrementar: (estado) => { estado.valor += 1; },
},
});
