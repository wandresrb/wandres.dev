cargo build --features "serde std"        # activa dos a la vez
cargo build --no-default-features --features serde
cargo build --all-features                # enciende todo: util en CI
