mi-app/
  index.html          # punto de entrada: aqui empieza el grafo
  package.json        # scripts y dependencias
  vite.config.ts      # configuracion (plugins, alias, server)
  public/             # activos servidos tal cual, sin procesar
  src/
    main.tsx          # el modulo que arranca la aplicacion
    app.tsx
  node_modules/
    .vite/            # cache del pre-bundling de dependencias
