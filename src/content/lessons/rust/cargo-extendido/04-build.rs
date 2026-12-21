fn main() {
    cc::Build::new()
        .file("src/nativo.c")
        .opt_level(2)
        .compile("nativo");              // produce libnativo.a y la enlaza
    println!("cargo::rerun-if-changed=src/nativo.c");
}
