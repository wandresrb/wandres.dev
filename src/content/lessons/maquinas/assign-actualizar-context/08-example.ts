actions: [
  assign({ cuenta: ({ context }) => context.cuenta + 1 }),   // cuenta pasa a 1
  assign({ doble: ({ context }) => context.cuenta * 2 }),    // ve cuenta 1 -> doble 2
  ({ context }) => console.log(context.cuenta, context.doble), // efecto: imprime 1 2
]
