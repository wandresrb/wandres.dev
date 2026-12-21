cargo build --release
cc main.c -L target/release -lmi_crate -o programa
