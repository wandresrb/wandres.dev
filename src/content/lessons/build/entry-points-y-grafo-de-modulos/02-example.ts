// rollup.config.ts — un solo entry
export default {
  input: "src/main.ts",
  output: { dir: "dist", format: "es" },
};

// varios entry points: una app multipágina o una librería con varias puertas
export default {
  input: {
    home: "src/home.ts",
    admin: "src/admin.ts",
  },
  output: { dir: "dist", format: "es" },
};
