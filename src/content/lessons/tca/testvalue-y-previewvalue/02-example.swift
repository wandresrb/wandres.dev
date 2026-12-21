public protocol TestDependencyKey {
  associatedtype Value: Sendable
  static var testValue: Value { get }
  static var previewValue: Value { get }   // por defecto, el testValue
}

public protocol DependencyKey: TestDependencyKey {
  static var liveValue: Value { get }
}
