@Dependency(\.mainQueue) var mainQueue

return publicador
  .debounce(for: .milliseconds(300), scheduler: mainQueue)
  .eraseToEffect()
