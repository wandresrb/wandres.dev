actions: [
  assign({ aperturas: ({ context }) => context.aperturas + 1 }), // PURA: cambia el context
  ({ context }) => trackAnalytics(context.aperturas),            // EFECTO: sale al mundo
]
