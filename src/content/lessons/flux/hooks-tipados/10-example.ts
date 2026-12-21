// regla que cierra la puerta de atras y explica por donde se pasa
"no-restricted-imports": ["error", {
  paths: [{
    name: "react-redux",
    importNames: ["useSelector", "useDispatch", "useStore"],
    message: "Usa useAppSelector, useAppDispatch o useAppStore de app/hooks.",
  }],
}]
