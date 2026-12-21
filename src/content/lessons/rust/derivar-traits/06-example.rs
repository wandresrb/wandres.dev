#[derive(Debug)]
struct Config { host: String, puerto: u16, tls: bool }

let c = Config { host: String::from("localhost"), puerto: 8080, tls: true };

println!("{:?}", c);
// Config { host: "localhost", puerto: 8080, tls: true }

println!("{:#?}", c);
// Config {
//     host: "localhost",
//     puerto: 8080,
//     tls: true,
// }
