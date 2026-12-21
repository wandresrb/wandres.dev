// Incorrecto: el reducer ya capturo el uuid real antes de entrar al ambito
let feature = Feature()
withDependencies {
  $0.uuid = .incrementing
} operation: {
  // demasiado tarde para lo que Feature capturo
}

// Correcto: el reducer nace dentro del ambito
withDependencies {
  $0.uuid = .incrementing
} operation: {
  let feature = Feature()
  // ...
}
