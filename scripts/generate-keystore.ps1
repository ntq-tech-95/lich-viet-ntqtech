# Tạo Keystore ký số cho bản Android Release (Google Play / APK chính thức)
# Yêu cầu: Đã cài JDK (có lệnh keytool trong PATH)

param(
  [string]$OutFile = "lichviet-release.keystore",
  [string]$Alias = "lichviet"
)

Write-Host "Đang tạo Keystore ký số Android tại: $OutFile (alias: $Alias)" -ForegroundColor Cyan
keytool -genkey -v `
  -keystore $OutFile `
  -alias $Alias `
  -keyalg RSA `
  -keysize 2048 `
  -validity 10000

if ($LASTEXITCODE -eq 0) {
  Write-Host ""
  Write-Host "Tạo keystore thành công! Để build bản Release (.apk & .aab), hãy đặt các biến môi trường:" -ForegroundColor Green
  Write-Host '  $env:ANDROID_KEYSTORE_PATH = "<đường-dẫn-tuyệt-đối-tới-file-keystore>"'
  Write-Host '  $env:ANDROID_KEYSTORE_PASSWORD = "<mật-khẩu-keystore>"'
  Write-Host "  `$env:ANDROID_KEY_ALIAS = `"$Alias`""
  Write-Host '  $env:ANDROID_KEY_PASSWORD = "<mật-khẩu-key>"'
  Write-Host "  cd android; .\gradlew assembleRelease bundleRelease"
}
