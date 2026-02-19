// このファイルは Tauri エントリーポイント
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    espanso_manager_lib::run()
}
