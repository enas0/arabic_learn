# No-Python fallback: serves this folder on http://localhost:8080/ (Windows PowerShell 5+)
$root=$PSScriptRoot;$port=8080
$l=New-Object System.Net.HttpListener;$l.Prefixes.Add("http://localhost:$port/");$l.Start()
$mime=@{".html"="text/html; charset=utf-8";".css"="text/css";".js"="text/javascript";".json"="application/json; charset=utf-8";".svg"="image/svg+xml";".png"="image/png";".jpg"="image/jpeg"}
Write-Host "Arabic Quest running at http://localhost:$port/  (Ctrl+C to stop)";Start-Process "http://localhost:$port/"
while($l.IsListening){$c=$l.GetContext();$p=$c.Request.Url.LocalPath;if($p -eq "/"){$p="/index.html"}
 $f=Join-Path $root ($p.TrimStart("/") -replace "/","\");
 if((Test-Path $f -PathType Leaf) -and $f.StartsWith($root)){$b=[IO.File]::ReadAllBytes($f);$e=[IO.Path]::GetExtension($f).ToLower();$c.Response.ContentType=$(if($mime[$e]){$mime[$e]}else{"application/octet-stream"});$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404}
 $c.Response.Close()}
