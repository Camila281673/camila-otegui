# Regenera los PDF del CV a partir de content/*.json (necesita Microsoft Edge).
$root = Split-Path $PSScriptRoot
node "$root\build.js"
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
foreach ($l in 'es', 'en') {
  $out = "$root\public\CV_Camila_Otegui_$($l.ToUpper()).pdf"
  $url = ([uri]"$root\.print\$l.html").AbsoluteUri
  Start-Process $edge -Wait -ArgumentList '--headless', '--disable-gpu', "--user-data-dir=`"$env:TEMP\cv-pdf-$l`"", '--no-pdf-header-footer', "--print-to-pdf=`"$out`"", "`"$url`""
}
node "$root\build.js"
