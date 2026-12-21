use std::process::ExitCode;

fn main() -> ExitCode {
    if entorno_ok() { ExitCode::SUCCESS } else { ExitCode::from(2) }
}
