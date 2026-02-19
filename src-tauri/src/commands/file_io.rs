#[tauri::command]
pub async fn read_file(path: String) -> Result<String, String> {
    tokio::fs::read_to_string(&path)
        .await
        .map_err(|e| format!("ファイル読み込みエラー: {}", e))
}

#[tauri::command]
pub async fn write_file(path: String, content: String) -> Result<(), String> {
    tokio::fs::write(&path, content.as_bytes())
        .await
        .map_err(|e| format!("ファイル書き込みエラー: {}", e))
}

#[tauri::command]
pub async fn file_exists(path: String) -> Result<bool, String> {
    match tokio::fs::metadata(&path).await {
        Ok(_) => Ok(true),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(e) => Err(format!("ファイル存在確認エラー: {}", e)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    #[tokio::test]
    async fn test_read_file_success() {
        let mut tmp = tempfile::NamedTempFile::new().unwrap();
        write!(tmp, "hello world").unwrap();
        let result = read_file(tmp.path().to_str().unwrap().to_string()).await;
        assert_eq!(result.unwrap(), "hello world");
    }

    #[tokio::test]
    async fn test_read_file_not_found() {
        let result = read_file("/nonexistent/path.txt".to_string()).await;
        assert!(result.is_err());
    }

    #[tokio::test]
    async fn test_write_file_success() {
        let tmp = tempfile::NamedTempFile::new().unwrap();
        let path = tmp.path().to_str().unwrap().to_string();
        let result = write_file(path.clone(), "test content".to_string()).await;
        assert!(result.is_ok());
        let content = std::fs::read_to_string(&path).unwrap();
        assert_eq!(content, "test content");
    }

    #[tokio::test]
    async fn test_file_exists_true() {
        let tmp = tempfile::NamedTempFile::new().unwrap();
        assert_eq!(file_exists(tmp.path().to_str().unwrap().to_string()).await.unwrap(), true);
    }

    #[tokio::test]
    async fn test_file_exists_false() {
        assert_eq!(file_exists("/nonexistent/path.txt".to_string()).await.unwrap(), false);
    }

    #[tokio::test]
    async fn test_write_preserves_crlf() {
        // \r\n を正確に保持するテスト
        let tmp = tempfile::NamedTempFile::new().unwrap();
        let path = tmp.path().to_str().unwrap().to_string();
        let content_with_crlf = "line1\r\nline2\r\nline3";
        write_file(path.clone(), content_with_crlf.to_string())
            .await
            .unwrap();
        let read_back = read_file(path).await.unwrap();
        assert_eq!(read_back, content_with_crlf);
    }
}
