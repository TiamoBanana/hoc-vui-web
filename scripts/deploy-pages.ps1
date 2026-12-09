# Build for GitHub Pages and force-push dist/ to the gh-pages branch.
# Images come from the sibling asset packs (scripts/asset-packs.json), so build on a machine that has them.
# Run from the web/ folder:  powershell -ExecutionPolicy Bypass -File scripts/deploy-pages.ps1
$ErrorActionPreference = 'Stop'
$env:BASE_PATH = '/hoc-vui-web/'
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
$remote = git remote get-url origin
Push-Location dist
try {
  if (Test-Path .git) { Remove-Item -Recurse -Force .git }
  git init -b gh-pages | Out-Null
  git add -A
  git commit -q -m "Deploy $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
  git push -f $remote gh-pages
  if ($LASTEXITCODE -ne 0) { throw 'Push failed' }
} finally {
  Remove-Item -Recurse -Force .git -ErrorAction SilentlyContinue
  Pop-Location
}
Write-Host 'Deployed: https://tiamobanana.github.io/hoc-vui-web/'
