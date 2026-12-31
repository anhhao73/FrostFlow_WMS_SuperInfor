#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{WebviewUrl, WebviewWindowBuilder};

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let url = "https://cold-storage-app-rnop.onrender.com/desktop".parse()?;
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("FrostFlow WMS")
                .inner_size(1280.0, 800.0)
                // Report export uses window.open, which a webview drops; download in place instead.
                .initialization_script("window.open = (url) => { window.location.assign(url); };")
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to start FrostFlow");
}
