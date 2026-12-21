// lo que babel-preset-solid entrega al plugin, en esencia
{
  moduleName: "solid-js/web",   // de aqui salen template, insert, effect, createComponent
  generate: "dom",              // "dom" | "ssr" | "universal"
  hydratable: true,             // emite claves de hidratacion para SSR
  delegateEvents: true,         // un solo listener global por tipo de evento
  wrapConditionals: true,       // envuelve && y ternarios en memos cuando conviene
  builtIns: ["For", "Show", "Switch", "Match", "Suspense"],
}
