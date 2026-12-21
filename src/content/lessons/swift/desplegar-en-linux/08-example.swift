#if canImport(Darwin)
import Darwin
#elseif canImport(Glibc)
import Glibc
#endif

protocol RelojDeSistema: Sendable {
    func ahora() -> Date
}
