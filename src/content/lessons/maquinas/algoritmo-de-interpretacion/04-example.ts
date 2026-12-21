// Patologia clasica: dos transiciones sin evento que se realimentan.
const bucle = setup({}).createMachine({
  initial: 'a',
  states: {
    a: { always: { target: 'b' } },
    b: { always: { target: 'a' } }, // el macrostep no converge jamas
  },
})
