.package(url: u, from: "1.2.0"),                      // 1.2.0 ..< 2.0.0
.package(url: u, .upToNextMinor(from: "1.2.0")),      // 1.2.0 ..< 1.3.0
.package(url: u, "1.2.0" ..< "1.5.0"),                // rango explicito
.package(url: u, exact: "1.2.3"),                     // una sola version
.package(url: u, branch: "main"),                     // sin version
.package(url: u, revision: "a1b2c3d")                 // un commit
