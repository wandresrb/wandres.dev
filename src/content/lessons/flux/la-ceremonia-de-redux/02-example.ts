// El contador clasico: cinco piezas conceptuales para sumar uno.
const INCREMENT = 'counter/increment'

function increment() {
  return { type: INCREMENT }
}

function counterReducer(state = { value: 0 }, action) {
  switch (action.type) {
    case INCREMENT:
      return { ...state, value: state.value + 1 }
    default:
      return state
  }
}
