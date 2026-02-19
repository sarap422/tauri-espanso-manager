/// AppHandle に依存しない純粋関数としてロジックを切り出す
fn build_default_base_yml_path(home_dir: &str, os: &str) -> String {
    match os {
        "macos" => format!(
            "{}/Library/Application Support/espanso/match/base.yml",
            home_dir
        ),
        "windows" => format!(
            "{}/AppData/Roaming/espanso/match/base.yml",
            home_dir
        ),
        _ => format!("{}/.config/espanso/match/base.yml", home_dir),
    }
}

#[tauri::command]
pub fn get_default_base_yml_path() -> String {
    let home = dirs::home_dir()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_default();

    #[cfg(target_os = "macos")]
    {
        build_default_base_yml_path(&home, "macos")
    }
    #[cfg(target_os = "windows")]
    {
        build_default_base_yml_path(&home, "windows")
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        build_default_base_yml_path(&home, "linux")
    }
}

#[tauri::command]
pub async fn launch_espanso(espanso_path: Option<String>) -> Result<(), String> {
    let cmd = espanso_path.unwrap_or_else(|| "espanso".to_string());

    #[cfg(target_os = "windows")]
    let args = vec!["service", "start", "--unmanaged"];
    #[cfg(not(target_os = "windows"))]
    let args = vec!["start"];

    match std::process::Command::new(&cmd).args(&args).spawn() {
        Ok(_) => Ok(()),
        Err(e) => {
            // "already running" 系のエラーはスキップ
            let msg = e.to_string();
            if msg.contains("already") {
                Ok(())
            } else {
                Err(format!("Espanso 起動エラー: {}", e))
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_path_macos() {
        let path = build_default_base_yml_path("/Users/testuser", "macos");
        assert_eq!(
            path,
            "/Users/testuser/Library/Application Support/espanso/match/base.yml"
        );
    }

    #[test]
    fn test_default_path_windows() {
        let path = build_default_base_yml_path("C:/Users/testuser", "windows");
        assert_eq!(
            path,
            "C:/Users/testuser/AppData/Roaming/espanso/match/base.yml"
        );
    }

    #[test]
    fn test_default_path_linux() {
        let path = build_default_base_yml_path("/home/testuser", "linux");
        assert_eq!(
            path,
            "/home/testuser/.config/espanso/match/base.yml"
        );
    }
}
