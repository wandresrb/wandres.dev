// src-tauri/src/main.rs — tres líneas, y no crecen nunca
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    app_lib::run()
}
