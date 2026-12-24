# Tiny static server for local preview: http://localhost:5500
$root = Split-Path -Parent $PSScriptRoot
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:5500/")
$l.Start()
Write-Host "Serving $root on http://localhost:5500"
$types = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8"; ".js"="application/javascript; charset=utf-8";
  ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".webp"="image/webp"; ".svg"="image/svg+xml"; ".mp4"="video/mp4" }
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
  if ($p -eq "") { $p = "index.html" }
  $f = Join-Path $root $p
  if ((Test-Path $f -PathType Leaf) -and ([IO.Path]::GetFullPath($f).StartsWith($root))) {
    $b = [IO.File]::ReadAllBytes($f)
    $ext = [IO.Path]::GetExtension($f).ToLower()
    $c.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" })
    # videos are sent in 1 MB pieces, so one playing video never blocks the other files
    $from = 0; $len = $b.Length
    if ($c.Request.Headers["Range"] -match 'bytes=(\d+)-(\d*)' -and [long]$Matches[1] -lt $b.Length) {
      $from = [int]$Matches[1]
      $to = [Math]::Min($from + 1MB, $b.Length) - 1
      if ($Matches[2]) { $to = [Math]::Min($to, [long]$Matches[2]) }
      $len = $to - $from + 1
      $c.Response.StatusCode = 206
      $c.Response.AddHeader("Content-Range", "bytes $from-$to/$($b.Length)")
    }
    $c.Response.AddHeader("Accept-Ranges", "bytes")
    $c.Response.ContentLength64 = $len
    try { $c.Response.OutputStream.Write($b, $from, $len) } catch {}
  } else { $c.Response.StatusCode = 404 }
  try { $c.Response.Close() } catch {}
}
