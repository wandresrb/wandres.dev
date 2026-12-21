mi-app/
├── public/            # activos servidos tal cual (favicon, imagenes)
├── src/
│   ├── routes/        # cada fichero es una ruta
│   │   └── index.tsx  # la ruta /
│   ├── app.tsx        # raiz compartida: Router y FileRoutes
│   ├── entry-client.tsx  # arranque en el navegador
│   ├── entry-server.tsx  # documento HTML y handler de servidor
│   └── global.d.ts    # tipos del entorno de SolidStart
├── app.config.ts      # configuracion del proyecto (siguiente leccion)
├── package.json
└── tsconfig.json
