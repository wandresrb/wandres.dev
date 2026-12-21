func a() -> Int                        // equivale a throws(Never)
func b() throws -> Int                 // equivale a throws(any Error)
func c() throws(ErrorDeAnalisis) -> Int
