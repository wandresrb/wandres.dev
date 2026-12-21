mi-app/
├─ index.html          # el host: contiene el div raiz y carga el modulo
├─ src/
│  ├─ index.tsx        # punto de entrada: llama a render()
│  ├─ App.tsx          # el componente raiz de tu UI
│  └─ index.css        # estilos globales
├─ vite.config.ts      # registra vite-plugin-solid
├─ tsconfig.json       # jsx en modo preserve, jsxImportSource solid-js
└─ package.json        # scripts dev, build y serve
