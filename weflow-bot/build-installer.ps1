# 把魔改旧版 WeFlow 便携包打包成 NSIS 安装器（隐私干净 + 检测修复）。
# 用法: .\build-installer.ps1 -WeFlowDir D:\WeFlow-Final -OutDir D:\out [-Version 4.0]
# 依赖: node、npx @electron/asar、electron-builder（可用任意已装 electron-builder 的工程）。
param(
  [string]$WeFlowDir = 'D:\WeFlow-Final',
  [string]$OutDir = 'D:\deepseek\_wflite-build\old-pack',
  [string]$Version = '4.0',
  [string]$ElectronBuilder = ''   # 留空=自动找 node_modules\.bin\electron-builder.cmd
)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$stage = Join-Path $OutDir 'app'

Write-Host "[1/5] 干净 staging（剔除个人/杂项）..."
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $stage | Out-Null
robocopy $WeFlowDir $stage /E /XD '_版本存档' '工作区' '新建文件夹' 'logs' /XF '冻结-不要再改.txt' 'RunAsAdmin.cmd' /NFL /NDL /NJH /NJS /NP /R:1 /W:1 | Out-Null

Write-Host "[2/5] 清理 wfai 个人数据（key/归档/文档/运行时）..."
$d = Join-Path $stage 'resources\wfai\data'
foreach ($f in @('config.json','config.json.bak','api.json','poll-cursors.json')) { $p = Join-Path $d $f; if (Test-Path $p) { Remove-Item $p -Force } }
foreach ($dir in @('archive','context','out')) { $p = Join-Path $d $dir; if (Test-Path $p) { Remove-Item $p -Recurse -Force } }
foreach ($dir in @('archive','context','out','stickers','workspace','plugins')) { $p = Join-Path $d $dir; if (-not (Test-Path $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null } }

Write-Host "[3/5] 解包 app.asar 并打检测补丁..."
$asar = Join-Path $stage 'resources\app.asar'
$work = Join-Path $OutDir 'asar-work'
if (Test-Path $work) { Remove-Item $work -Recurse -Force }
npx --yes @electron/asar extract $asar $work
$main = Join-Path $work 'dist-electron\main-CYwVc7t8.js'
node (Join-Path $here 'tools\patch-detect.js') $main
node (Join-Path $here 'tools\patch-asar-file.js') $asar $asar $main 'dist-electron/main-CYwVc7t8.js'

Write-Host "[4/5] 写打包工程 package.json..."
$pkg = @{
  name = 'weflow'; version = $Version; description = 'WeFlow 微信聊天记录工具 + AI 助手（魔改修复版）'
  build = @{
    appId = 'com.weflow.desktop'; productName = 'WeFlow'; electronVersion = '41.1.1'
    directories = @{ output = 'dist' }
    win = @{ target = @('nsis'); icon = 'app/resources/icon.ico' }
    nsis = @{ oneClick = $false; allowToChangeInstallationDirectory = $true; createDesktopShortcut = $true; createStartMenuShortcut = $true; shortcutName = 'WeFlow'; artifactName = 'WeFlow-${version}-x64-Setup.${ext}' }
  }
} | ConvertTo-Json -Depth 6
Set-Content (Join-Path $OutDir 'package.json') $pkg -Encoding UTF8

Write-Host "[5/5] electron-builder --prepackaged..."
if (-not $ElectronBuilder) {
  $cand = Get-ChildItem 'D:\deepseek' -Recurse -Filter 'electron-builder.cmd' -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match 'node_modules\\\.bin' } | Select-Object -First 1
  if ($cand) { $ElectronBuilder = $cand.FullName }
}
if (-not $ElectronBuilder) { throw '找不到 electron-builder，请用 -ElectronBuilder 指定' }
$env:ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/'
Push-Location $OutDir
& $ElectronBuilder --win nsis --x64 --prepackaged $stage --project $OutDir
Pop-Location
Write-Host "完成: $OutDir\dist\WeFlow-$Version-x64-Setup.exe"
