# 電腦快手瀏覽器｜一鍵編譯。用法：powershell -ExecutionPolicy Bypass -File build.ps1
# -Test 只給開發測試用（多了自動操作的功能），要用 -Out 指到別的資料夾。
param([switch]$Test, [string]$Out)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root '原始碼'
$lib = Join-Path $root 'lib'
if (-not $Out) {
    if ($Test) { throw '測試版要指定 -Out 資料夾' }
    $Out = Join-Path $root 'dist\電腦快手瀏覽器'
}

$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$runtimeDll = "$env:WINDIR\Microsoft.NET\assembly\GAC_MSIL\System.Runtime\v4.0_4.0.0.0__b03f5f7f11d50a3a\System.Runtime.dll"

# 只清掉「上次編出來的資料夾」，避免 -Out 指錯刪到別的東西
if ((Test-Path -LiteralPath $Out) -and (Get-ChildItem -LiteralPath $Out -Force)) {
    if (-not (Test-Path -LiteralPath (Join-Path $Out 'KQBrowser.exe'))) { throw "資料夾裡有別的東西，不動它：$Out" }
    Remove-Item -LiteralPath $Out -Recurse -Force
}
New-Item -ItemType Directory -Force -Path (Join-Path $Out 'ui\refs') | Out-Null

$cscArgs = @(
    '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
    "/out:$Out\KQBrowser.exe",
    "/win32manifest:$src\app.manifest",
    "/reference:$lib\Microsoft.Web.WebView2.Core.dll",
    "/reference:$lib\Microsoft.Web.WebView2.WinForms.dll",
    '/reference:System.dll', '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
    '/reference:System.Web.Extensions.dll', "/reference:$runtimeDll"
)
if ($Test) { $cscArgs += '/define:TESTHOOK' }
$cscArgs += "$src\Program.cs", "$src\TestHook.cs"
& $csc $cscArgs
if ($LASTEXITCODE -ne 0) { throw '編譯失敗' }

Copy-Item "$lib\Microsoft.Web.WebView2.Core.dll", "$lib\Microsoft.Web.WebView2.WinForms.dll", "$lib\WebView2Loader.dll", "$lib\WebView2_LICENSE.txt", "$lib\WebView2_NOTICE.txt" $Out
Copy-Item "$src\config.json" $Out
Copy-Item "$src\ui\*.html" "$Out\ui"
Copy-Item "$src\ui\refs\*.svg" "$Out\ui\refs"
Copy-Item "$root\README.md" $Out

$size = (Get-ChildItem -LiteralPath $Out -Recurse -File | Measure-Object Length -Sum).Sum
'完成：{0}（{1:N0} KB）' -f $Out, ($size / 1KB)
