public protocol Clock<Duration>: Sendable {
  associatedtype Instant: InstantProtocol
  var now: Instant { get }
  var minimumResolution: Instant.Duration { get }
  func sleep(until deadline: Instant, tolerance: Instant.Duration?) async throws
}
